// WF-18 | Proxy lấy danh sách hợp đồng sắp hết hạn & chạy webhook Renewal Management Agent trên n8n.
import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiKey, getInternalApiUrl, getN8nRenewalTrackingWebhookUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để xem danh sách hợp đồng.' }, { status: 401 });
  }

  try {
    const res = await fetch(`${getInternalApiUrl()}/quotations/renewals`, {
      headers: {
        'x-api-key': getInternalApiKey(),
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Không thể kết nối Backend khi tải danh sách hợp đồng.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để chạy quét gia hạn hợp đồng.' }, { status: 401 });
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
    const body = await request.json().catch(() => ({}));
    const upstream = await fetch(getN8nRenewalTrackingWebhookUrl(), {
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
        { error: 'Workflow WF-18 trên n8n trả về lỗi khi quét gia hạn hợp đồng.', details: data },
        { status: upstream.status >= 400 ? upstream.status : 502 },
      );
    }
    return NextResponse.json({ status: 'ok', workflow: 'WF-18', data }, { status: 200 });
  } catch (err) {
    console.error('[wf18] proxy error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: 'Không thể kết nối webhook WF-18 trên n8n. Hãy kiểm tra workflow đã Active chưa.' },
      { status: 503 },
    );
  }
}
