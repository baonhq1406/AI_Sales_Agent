// WF-13 | Proxy từ giao diện Sales tới webhook AI Lead Scoring & Segment trên n8n.
import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiUrl, getN8nLeadScoringWebhookUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để chấm điểm khách hàng.' }, { status: 401 });
  }

  try {
    const meRes = await fetch(`${getInternalApiUrl()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!meRes.ok) {
      return NextResponse.json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: 'Không thể kết nối Backend xác thực.' }, { status: 502 });
  }

  try {
    const body = await request.json();
    const upstream = await fetch(getN8nLeadScoringWebhookUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45_000),
      cache: 'no-store',
    });
    const text = await upstream.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }
    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Workflow WF-13 trên n8n chưa sẵn sàng hoặc trả về lỗi.', details: data },
        { status: upstream.status >= 400 ? upstream.status : 502 },
      );
    }
    return NextResponse.json({ status: 'ok', workflow: 'WF-13', data }, { status: 200 });
  } catch (err) {
    console.error('[wf13] proxy error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: 'Không thể kết nối webhook WF-13 trên n8n. Hãy kiểm tra workflow đã Active chưa.' },
      { status: 503 },
    );
  }
}
