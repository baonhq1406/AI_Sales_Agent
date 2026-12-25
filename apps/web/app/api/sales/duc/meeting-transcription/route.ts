// WF-17 | Proxy tải file ghi âm cuộc họp -> Groq Whisper STT + LLM trích Action Items -> n8n WF-17 tạo Jira & gửi Slack.
import { NextRequest, NextResponse } from 'next/server';
import {
  getInternalApiKey,
  getInternalApiUrl,
  getN8nMeetingExecutionWebhookUrl,
} from '@/lib/config';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 25 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để bóc băng cuộc họp.' }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Vui lòng chọn file ghi âm (.mp3, .wav, .m4a, .ogg).' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File ghi âm vượt quá giới hạn 25 MB.' }, { status: 413 });
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const audioBase64 = Buffer.from(arrayBuffer).toString('base64');

    const res = await fetch(`${getInternalApiUrl()}/quotations/meeting-transcribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': getInternalApiKey(),
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        audioBase64,
        fileName: file.name || 'meeting.mp3',
        mimeType: file.type || 'audio/mpeg',
      }),
      signal: AbortSignal.timeout(120_000),
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.message || data?.error || 'Không thể phân tích file ghi âm cuộc họp.' },
        { status: res.status },
      );
    }

    const meetingData = (data.data || data) as Record<string, unknown>;

    // Bước 2: Đẩy biên bản + Action Items sang webhook n8n WF-17 để tạo Issue thật trên Jira & gửi báo cáo vào Slack
    let n8nDispatch: Record<string, unknown> = {
      n8n_dispatched: false,
      jira_created_count: 0,
      jira_tasks: [],
      slack_sent: false,
      slack_channel: '#all-duc-w',
    };

    if (meetingData.transcript || meetingData.summary) {
      try {
        const dispatchRes = await fetch(getN8nMeetingExecutionWebhookUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file_name: meetingData.file_name || file.name || 'meeting.mp3',
            transcript: meetingData.transcript || '',
            summary: meetingData.summary || '',
            action_items: Array.isArray(meetingData.action_items) ? meetingData.action_items : [],
            calendar_event: meetingData.calendar_event || null,
          }),
          signal: AbortSignal.timeout(45_000),
          cache: 'no-store',
        });
        const dispatchJson = await dispatchRes.json().catch(() => ({}));
        if (dispatchRes.ok && dispatchJson && typeof dispatchJson === 'object') {
          n8nDispatch = {
            n8n_dispatched: true,
            jira_created_count: Number(dispatchJson.jira_created_count || 0),
            jira_tasks: Array.isArray(dispatchJson.jira_tasks) ? dispatchJson.jira_tasks : [],
            jira_errors: Array.isArray(dispatchJson.jira_errors) ? dispatchJson.jira_errors : [],
            slack_sent: Boolean(dispatchJson.slack_sent),
            slack_channel: dispatchJson.slack_channel || '#all-duc-w',
            slack_error: dispatchJson.slack_error || null,
          };
        } else {
          n8nDispatch = {
            ...n8nDispatch,
            dispatch_error:
              (dispatchJson as Record<string, unknown>)?.message ||
              `Webhook WF-17 trả về HTTP ${dispatchRes.status}`,
          };
        }
      } catch (err) {
        console.error('[wf17] n8n dispatch error:', err instanceof Error ? err.message : err);
        n8nDispatch = {
          ...n8nDispatch,
          dispatch_error: 'Không kết nối được webhook n8n WF-17 để đồng bộ Jira/Slack.',
        };
      }
    }

    return NextResponse.json(
      { status: 'ok', workflow: 'WF-17', data: { ...meetingData, ...n8nDispatch } },
      { status: 200 },
    );
  } catch (err) {
    console.error('[wf17] transcribe error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: 'Hệ thống bóc băng cuộc họp tạm thời không phản hồi. Vui lòng thử lại.' },
      { status: 503 },
    );
  }
}
