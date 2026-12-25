import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiKey, getInternalApiUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) return NextResponse.json({ error: 'Bạn cần đăng nhập quản lý' }, { status: 401 });
  const apiKey = getInternalApiKey();
  const apiUrl = getInternalApiUrl();

  try {
    const response = await fetch(
      `${apiUrl}/dashboard/overview`,
      {
        headers: {
          'x-api-key': apiKey,
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { error: 'Cannot connect to Dashboard API' },
      { status: 502 }
    );
  }
}
