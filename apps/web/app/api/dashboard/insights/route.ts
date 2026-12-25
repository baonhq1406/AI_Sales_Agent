import { NextRequest, NextResponse } from 'next/server';
import { getInternalApiKey, getInternalApiUrl } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sale_session')?.value;
  if (!token) return NextResponse.json({ error: 'Bạn cần đăng nhập quản lý' }, { status: 401 });
  const apiUrl = getInternalApiUrl();
  const apiKey = getInternalApiKey();

  try {
    const response = await fetch(`${apiUrl}/dashboard/insights`, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
          Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Không thể lấy phân tích AI' },
        { status: response.status },
      );
    }

    const result = await response.json();

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: 'Không thể kết nối đến AI Insights' },
      { status: 503 },
    );
  }
}
