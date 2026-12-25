import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiKey, getInternalApiUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để xem danh sách báo giá.' }, { status: 401 });
  }

  try {
    const res = await fetch(`${getInternalApiUrl()}/quotations`, {
      headers: {
        'x-api-key': getInternalApiKey(),
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Không thể kết nối Backend khi tải báo giá.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để tạo báo giá.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const res = await fetch(`${getInternalApiUrl()}/quotations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': getInternalApiKey(),
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Không thể kết nối Backend khi tạo báo giá.' }, { status: 502 });
  }
}
