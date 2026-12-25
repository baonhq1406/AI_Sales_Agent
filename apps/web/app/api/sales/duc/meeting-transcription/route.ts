// WF-17 | Proxy tải file ghi âm cuộc họp -> Groq Whisper STT + LLM trích Action Items (Jira/Calendar).
import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiKey, getInternalApiUrl } from '@/lib/config';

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
    return NextResponse.json({ status: 'ok', workflow: 'WF-17', data: data.data || data }, { status: 200 });
  } catch (err) {
    console.error('[wf17] transcribe error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: 'Hệ thống bóc băng cuộc họp tạm thời không phản hồi. Vui lòng thử lại.' },
      { status: 503 },
    );
  }
}
