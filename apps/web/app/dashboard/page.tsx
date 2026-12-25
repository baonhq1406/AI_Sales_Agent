'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardCharts from './DashboardCharts';
import AIInsights from './AIInsights';

type DashboardData = {
  total_leads: number;
  total_interactions: number;
  avg_lead_score: string | null;
  avg_health_score: string | null;
  high_churn_customers: number;
  pending_tasks: number;
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  async function loadData() {
    try {
      const res = await fetch('/api/dashboard/overview');
      if (res.status === 401) { window.location.assign('/login'); throw new Error('Bạn cần đăng nhập'); }
      if (res.status === 403) throw new Error('Chỉ quản lý hoặc admin được xem dashboard.');
      if (!res.ok) throw new Error('Không thể tải dữ liệu thống kê từ máy chủ');
      const result = await res.json();
      setData(result.data);
      setLastUpdated(new Date().toLocaleTimeString('vi-VN'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleRefresh() {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    loadData();
  }

  const avgLeadNum = data?.avg_lead_score ? Number(data.avg_lead_score) : null;
  const avgHealthNum = data?.avg_health_score ? Number(data.avg_health_score) : null;

  const kpis = [
    {
      title: 'Tổng khách hàng tiềm năng',
      value: data?.total_leads ?? 0,
      unit: 'hồ sơ',
      hint: 'Tổng số hồ sơ khách hàng đang quản lý',
      progress: null as number | null,
      tone: 'default' as const,
    },
    {
      title: 'Tương tác đa kênh',
      value: data?.total_interactions ?? 0,
      unit: 'lượt',
      hint: 'Tổng hợp cuộc gọi thoại, Email và biểu mẫu web',
      progress: null as number | null,
      tone: 'default' as const,
    },
    {
      title: 'Điểm tiềm năng trung bình',
      value: avgLeadNum !== null ? avgLeadNum.toFixed(1) : '—',
      unit: '/ 100',
      hint: 'Đánh giá mức độ sẵn sàng mua hàng',
      progress: avgLeadNum,
      tone: 'default' as const,
    },
    {
      title: 'Chỉ số gắn kết khách hàng',
      value: avgHealthNum !== null ? avgHealthNum.toFixed(1) : '—',
      unit: '/ 100',
      hint: 'Mức độ hài lòng và tương tác định kỳ',
      progress: avgHealthNum,
      tone: 'default' as const,
    },
    {
      title: 'Cảnh báo rủi ro rời bỏ',
      value: data?.high_churn_customers ?? 0,
      unit: 'khách hàng',
      hint: 'Khách hàng cần ưu tiên chăm sóc giữ chân',
      progress: null as number | null,
      tone: (data?.high_churn_customers ?? 0) > 0 ? ('danger' as const) : ('default' as const),
    },
    {
      title: 'Tác vụ đang chờ xử lý',
      value: data?.pending_tasks ?? 0,
      unit: 'tác vụ',
      hint: 'Cuộc gọi và yêu cầu trong hàng đợi',
      progress: null as number | null,
      tone: 'default' as const,
    },
  ];

  return (
    <main className="bg-[#f8fafc]">
      <div className="mx-auto min-h-[calc(100vh-140px)] max-w-[1240px] border-x border-slate-200/80 bg-white">
        {/* Header Band */}
        <div className="flex flex-col gap-4 border-b border-slate-200/80 px-6 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-10">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#020617]">
              Báo cáo kinh doanh &amp; Hiệu suất
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Tổng quan phễu khách hàng, lưu lượng tương tác và khuyến nghị hành động.
              {lastUpdated ? ` Cập nhật lúc ${lastUpdated}.` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span>{refreshing ? 'Đang cập nhật...' : 'Làm mới'}</span>
            </button>
            <Link
              href="/sales"
              className="inline-flex items-center rounded-lg bg-[#0369a1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] transition-colors"
            >
              Mở Sales Workspace
            </Link>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 divide-y divide-slate-200/80 border-b border-slate-200/80 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="p-6 animate-pulse space-y-3">
                <div className="h-3.5 w-32 rounded bg-slate-100" />
                <div className="h-7 w-20 rounded bg-slate-100" />
                <div className="h-3 w-44 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mx-6 my-6 sm:mx-10 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded border border-red-200 bg-white px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Hairline 6-Metric Architectural Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-px border-b border-slate-200/80 bg-slate-200/80 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((card) => (
              <div key={card.title} className="bg-white p-6 flex flex-col justify-between">
                <p className="text-xs font-medium text-slate-500">{card.title}</p>

                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-3xl font-bold tracking-tight tabular-nums ${
                        card.tone === 'danger' ? 'text-red-600' : 'text-[#020617]'
                      }`}
                    >
                      {card.value}
                    </span>
                    <span className="text-xs text-slate-400">{card.unit}</span>
                  </div>

                  {card.progress !== null && (
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0369a1]"
                        style={{ width: `${Math.min(100, Math.max(0, card.progress))}%` }}
                      />
                    </div>
                  )}

                  <p className="mt-2 text-xs text-slate-500">{card.hint}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Charts & AI Insights */}
        <div className="space-y-6 p-6 sm:p-10 bg-[#f8fafc]/50">
          <DashboardCharts refreshKey={refreshKey} />
          <AIInsights />
        </div>
      </div>
    </main>
  );
}
