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
      hint: 'Tổng số lead ghi nhận trong PostgreSQL',
      progress: null as number | null,
      tone: 'default' as const,
    },
    {
      title: 'Tương tác đa kênh',
      value: data?.total_interactions ?? 0,
      unit: 'lượt',
      hint: 'Voice AI, Email và Web Form',
      progress: null as number | null,
      tone: 'default' as const,
    },
    {
      title: 'Điểm lead trung bình',
      value: avgLeadNum !== null ? avgLeadNum.toFixed(1) : '—',
      unit: '/ 100',
      hint: 'Chấm điểm tự động theo ngữ cảnh',
      progress: avgLeadNum,
      tone: 'default' as const,
    },
    {
      title: 'Chỉ số sức khỏe khách hàng',
      value: avgHealthNum !== null ? avgHealthNum.toFixed(1) : '—',
      unit: '/ 100',
      hint: 'Mức độ gắn kết Customer 360',
      progress: avgHealthNum,
      tone: 'default' as const,
    },
    {
      title: 'Cảnh báo rủi ro rời bỏ',
      value: data?.high_churn_customers ?? 0,
      unit: 'khách hàng',
      hint: 'Churn risk ≥ 70 cần chăm sóc',
      progress: null as number | null,
      tone: (data?.high_churn_customers ?? 0) > 0 ? ('danger' as const) : ('default' as const),
    },
    {
      title: 'Tác vụ AI đang chờ',
      value: data?.pending_tasks ?? 0,
      unit: 'tác vụ',
      hint: 'Hàng đợi xử lý cuộc gọi & yêu cầu',
      progress: null as number | null,
      tone: 'default' as const,
    },
  ];

  return (
    <main className="min-h-[calc(100vh-140px)] bg-[#f6f9fc] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              Báo cáo kinh doanh &amp; AI Analytics
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Tổng hợp chỉ số phễu bán hàng, lưu lượng tương tác và khuyến nghị vận hành.
              {lastUpdated ? ` Cập nhật lúc ${lastUpdated}.` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              <span>{refreshing ? 'Đang đồng bộ...' : 'Làm mới'}</span>
            </button>
            <Link
              href="/sales"
              className="inline-flex items-center rounded-md bg-[#0052cc] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0747a6] transition-colors"
            >
              Mở Sales Workspace
            </Link>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-xl border border-zinc-200 bg-white p-5 animate-pulse space-y-3"
              >
                <div className="h-3.5 w-32 rounded bg-zinc-100" />
                <div className="h-7 w-20 rounded bg-zinc-100" />
                <div className="h-3 w-44 rounded bg-zinc-100" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded border border-red-200 bg-white px-2.5 py-1 font-medium text-red-700 hover:bg-red-50"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Clean 6-Metric Hairline Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((card) => (
              <div key={card.title} className="bg-white p-5 flex flex-col justify-between">
                <p className="text-xs font-medium text-zinc-500">{card.title}</p>

                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-2xl font-semibold tracking-tight tabular-nums ${
                        card.tone === 'danger' ? 'text-red-600' : 'text-zinc-950'
                      }`}
                    >
                      {card.value}
                    </span>
                    <span className="text-xs text-zinc-400">{card.unit}</span>
                  </div>

                  {card.progress !== null && (
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-[#0052cc]"
                        style={{ width: `${Math.min(100, Math.max(0, card.progress))}%` }}
                      />
                    </div>
                  )}

                  <p className="mt-2 text-xs text-zinc-400">{card.hint}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Charts & AI Insights */}
        <DashboardCharts refreshKey={refreshKey} />
        <AIInsights />
      </div>
    </main>
  );
}
