'use client';

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type ChartItem = {
  total: number;
  status?: string;
  channel?: string;
};

type ChartsData = {
  leads_by_status: ChartItem[];
  interactions_by_channel: ChartItem[];
};

const PIE_COLORS = ['#0369a1', '#0d9488', '#334155', '#d97706', '#64748b', '#dc2626'];

const STATUS_LABELS: Record<string, string> = {
  new: 'Mới tiếp nhận',
  contacted: 'Đã liên hệ',
  qualified: 'Đủ điều kiện',
  proposal_sent: 'Đã gửi báo giá',
  won: 'Chốt thành công',
  lost: 'Tạm dừng',
};

const CHANNEL_LABELS: Record<string, string> = {
  voice: 'Tổng đài thoại',
  web: 'Biểu mẫu Web',
  form: 'Biểu mẫu Web',
  email: 'Email',
  chat: 'Trò chuyện trực tuyến',
  system: 'Tự động hóa',
};

export default function DashboardCharts({ refreshKey = 0 }: { refreshKey?: number }) {
  const [data, setData] = useState<ChartsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch('/api/dashboard/charts')
      .then(async (res) => {
        if (!res.ok) throw new Error('Không thể tải dữ liệu biểu đồ');
        return res.json();
      })
      .then((result) => {
        setData(result.data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs"
          >
            <div className="h-5 w-48 rounded-md animate-shimmer mb-2" />
            <div className="h-3 w-64 rounded-md animate-shimmer mb-6" />
            <div className="h-64 w-full rounded-2xl animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
        {error}
      </div>
    );
  }

  if (!data) return null;

  const rawLeads = data.leads_by_status || [];
  const rawInteractions = data.interactions_by_channel || [];

  const totalLeads = rawLeads.reduce((acc, curr) => acc + Number(curr.total || 0), 0);
  const totalInteractions = rawInteractions.reduce((acc, curr) => acc + Number(curr.total || 0), 0);

  const formattedLeads = rawLeads.map((item) => {
    const key = (item.status || '').toLowerCase();
    return {
      ...item,
      total: Number(item.total || 0),
      displayName: STATUS_LABELS[key] || item.status || 'Khác',
    };
  });

  const formattedInteractions = rawInteractions.map((item) => {
    const key = (item.channel || '').toLowerCase();
    return {
      ...item,
      total: Number(item.total || 0),
      displayName: CHANNEL_LABELS[key] || item.channel || 'Kênh khác',
    };
  });

  return (
    <section className="space-y-4">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lead Status Donut Chart + Breakdown Table */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-sm font-bold text-[#0f172a]">
                  Phân bổ trạng thái khách hàng
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Tỷ trọng theo từng giai đoạn chăm sóc</p>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-[#0f172a] tabular-nums">
                {totalLeads} hồ sơ
              </span>
            </div>

            {formattedLeads.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-2xl bg-slate-50/70 text-slate-400">
                <p className="text-sm font-medium">Chưa có dữ liệu phân bố Lead</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-12 items-center">
                <div className="h-60 sm:col-span-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={formattedLeads}
                        dataKey="total"
                        nameKey="displayName"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {formattedLeads.map((_, index) => (
                          <Cell
                            key={index}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255, 255, 255, 0.98)',
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                          boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Custom Legend & Percentage Breakdown */}
                <div className="sm:col-span-6 space-y-2">
                  {formattedLeads.map((item, idx) => {
                    const pct = totalLeads > 0 ? Math.round((item.total / totalLeads) * 100) : 0;
                    return (
                      <div
                        key={item.displayName}
                        className="flex items-center justify-between rounded-xl bg-slate-50/80 px-3 py-2 text-xs border border-slate-100"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          <span className="font-semibold text-slate-700 truncate">
                            {item.displayName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-slate-900">{item.total}</span>
                          <span className="w-9 text-right text-[11px] font-medium text-slate-400">
                            ({pct}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Cập nhật trực tiếp theo tiến độ bán hàng</span>
            <span>Dữ liệu trực tuyến</span>
          </div>
        </div>

        {/* Channel Interactions Bar Chart */}
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-sm font-bold text-[#0f172a]">
                  Lưu lượng tương tác theo kênh
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Tổng hợp cuộc gọi, biểu mẫu và tự động hóa</p>
              </div>
              <span className="rounded-md bg-[#f0f9ff] px-2.5 py-1 font-mono text-xs font-semibold text-[#0369a1] tabular-nums">
                {totalInteractions} lượt
              </span>
            </div>

            {formattedInteractions.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-2xl bg-slate-50/70 text-slate-400">
                <p className="text-sm font-medium">Chưa có dữ liệu lượt tương tác</p>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={formattedInteractions}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="displayName"
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.98)',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                        boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
                      }}
                    />
                    <Bar
                      dataKey="total"
                      name="Số lượt tương tác"
                      fill="#0369a1"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Đồng bộ từ tổng đài thoại và các kênh tiếp nhận</span>
            <span>Đa kênh</span>
          </div>
        </div>
      </div>
    </section>
  );
}
