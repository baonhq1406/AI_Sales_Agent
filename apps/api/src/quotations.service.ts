import { Injectable, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from './database.service';

export interface QuotationItemInput {
  product: string;
  quantity: number;
  unit_price: number;
}

export interface CreateQuotationInput {
  customer_name: string;
  customer_email: string;
  company_name?: string;
  discount_percent?: number;
  items: QuotationItemInput[];
}

@Injectable()
export class QuotationsService {
  constructor(private readonly db: DatabaseService) {}

  private async ensureQuotationsTable() {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS public.quotations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        deal_id UUID,
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) DEFAULT 'Cong ty TNHH Mau',
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
        discount_percent NUMERIC(5,2) DEFAULT 0,
        total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
        pdf_status VARCHAR(50) DEFAULT 'PENDING',
        pdf_file_path TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        approval_status VARCHAR(50) DEFAULT 'PENDING_APPROVAL',
        approved_by VARCHAR(255),
        approval_note TEXT
      )
    `);
  }

  async findAll() {
    await this.ensureQuotationsTable();
    const res = await this.db.query(`
      SELECT
        id,
        deal_id,
        customer_name,
        customer_email,
        company_name,
        items,
        subtotal::float8 AS subtotal,
        discount_percent::float8 AS discount_percent,
        total_amount::float8 AS total_amount,
        pdf_status,
        pdf_file_path,
        approval_status,
        approved_by,
        approval_note,
        created_at
      FROM public.quotations
      ORDER BY created_at DESC
      LIMIT 50
    `);
    return res.rows;
  }

  async create(input: CreateQuotationInput) {
    await this.ensureQuotationsTable();
    const customerName = (input.customer_name || '').trim();
    const customerEmail = (input.customer_email || '').trim();
    const companyName = (input.company_name || 'Khách hàng Doanh nghiệp').trim();
    const items = Array.isArray(input.items) ? input.items : [];

    if (!customerName || !customerEmail || items.length === 0) {
      throw new BadRequestException('Vui lòng nhập đầy đủ tên khách hàng, email và ít nhất 1 hạng mục.');
    }

    const normalizedItems = items.map((item) => ({
      product: String(item.product || 'Dịch vụ AI Sales Agent').trim(),
      quantity: Math.max(1, Number(item.quantity) || 1),
      unit_price: Math.max(0, Number(item.unit_price) || 0),
    }));

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
    const discountPercent = Math.min(100, Math.max(0, Number(input.discount_percent) || 0));
    const totalAmount = Math.round(subtotal * (1 - discountPercent / 100));

    const res = await this.db.query(
      `INSERT INTO public.quotations (
        customer_name, customer_email, company_name, items, subtotal, discount_percent, total_amount, pdf_status, approval_status
      ) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, 'PENDING', 'PENDING_APPROVAL')
      RETURNING
        id, customer_name, customer_email, company_name, items,
        subtotal::float8 AS subtotal,
        discount_percent::float8 AS discount_percent,
        total_amount::float8 AS total_amount,
        pdf_status, pdf_file_path, approval_status, created_at`,
      [customerName, customerEmail, companyName, JSON.stringify(normalizedItems), subtotal, discountPercent, totalAmount],
    );
    return res.rows[0];
  }

  async listRenewalContracts() {
    const res = await this.db.query(`
      SELECT
        id,
        lifecycle_stage,
        health_score::float8 AS health_score,
        churn_risk::float8 AS churn_risk,
        attributes->>'contract_id' AS contract_id,
        attributes->>'company_name' AS company_name,
        attributes->>'contact_email' AS contact_email,
        COALESCE((attributes->>'contract_value')::float8, 0) AS contract_value,
        attributes->>'contract_end_date' AS contract_end_date,
        attributes->>'renewal_status' AS renewal_status,
        attributes->>'renewal_priority' AS renewal_priority,
        attributes->>'recommended_action' AS recommended_action,
        attributes->>'last_renewal_reminder_at' AS last_renewal_reminder_at,
        updated_at
      FROM public.customer_profiles
      WHERE attributes ? 'contract_id' OR attributes ? 'contract_end_date'
      ORDER BY updated_at DESC
      LIMIT 30
    `);
    return res.rows;
  }

  async transcribeMeeting(audioBase64: string, fileName: string, mimeType: string) {
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      throw new ServiceUnavailableException('GROQ_API_KEY chưa được cấu hình trên máy chủ API.');
    }

    const buffer = Buffer.from(audioBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 25 * 1024 * 1024) {
      throw new BadRequestException('File âm thanh không hợp lệ hoặc vượt quá 25 MB.');
    }

    // 1. Groq Whisper Speech-to-Text
    const sttForm = new FormData();
    const blob = new Blob([buffer], { type: mimeType || 'audio/mpeg' });
    sttForm.append('file', blob, fileName || 'meeting.mp3');
    sttForm.append('model', process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo');
    sttForm.append('language', 'vi');
    sttForm.append('response_format', 'json');

    const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${groqKey}` },
      body: sttForm,
    });

    if (!sttRes.ok) {
      const errText = await sttRes.text().catch(() => '');
      throw new ServiceUnavailableException(`Groq Whisper lỗi (${sttRes.status}): ${errText.slice(0, 200)}`);
    }

    const sttJson = (await sttRes.json()) as { text?: string };
    const transcript = (sttJson.text || '').trim();

    if (!transcript) {
      return {
        transcript: '',
        summary: 'Không nhận diện được lời thoại rõ ràng từ file ghi âm.',
        action_items: [],
        calendar_event: null,
      };
    }

    // 2. Groq LLM Extract Summary, Action Items (Jira) & Follow-up Calendar Event
    const llmRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Bạn là trợ lý thư ký cuộc họp B2B (WF-17 Meeting-to-Execution). Hãy đọc biên bản bóc băng tiếng Việt và trả về JSON với đúng cấu trúc: {"summary":"tóm tắt ngắn gọn 2-3 câu","action_items":[{"title":"tiêu đề task Jira","assignee":"người phụ trách hoặc Sales Team","priority":"High|Medium|Low","due_date":"YYYY-MM-DD hoặc Trong tuần này","description":"mô tả chi tiết"}],"calendar_event":{"title":"tiêu đề lịch hẹn tiếp theo","suggested_time":"thời gian đề xuất","notes":"mục tiêu cuộc họp tiếp theo"}}.',
          },
          { role: 'user', content: `Nội dung bóc băng cuộc họp:\n${transcript}` },
        ],
      }),
    });

    let summary = 'Đã bóc băng thành công nội dung cuộc họp.';
    let actionItems: Array<{ title: string; assignee: string; priority: string; due_date: string; description: string }> = [];
    let calendarEvent: { title: string; suggested_time: string; notes: string } | null = null;

    if (llmRes.ok) {
      const llmJson = (await llmRes.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const content = llmJson.choices?.[0]?.message?.content || '{}';
      try {
        const parsed = JSON.parse(content) as {
          summary?: string;
          action_items?: typeof actionItems;
          calendar_event?: typeof calendarEvent;
        };
        if (parsed.summary) summary = parsed.summary;
        if (Array.isArray(parsed.action_items)) actionItems = parsed.action_items;
        if (parsed.calendar_event) calendarEvent = parsed.calendar_event;
      } catch {
        // fallback to transcript only
      }
    }

    return {
      file_name: fileName,
      transcript,
      summary,
      action_items: actionItems,
      calendar_event: calendarEvent,
      jira_project: 'ESFLDHJA',
    };
  }
}
