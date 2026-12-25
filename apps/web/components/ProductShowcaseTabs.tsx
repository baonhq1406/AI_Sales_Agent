'use client';

import { useState } from 'react';
import Link from 'next/link';

type TabId = 'outbound' | 'inbound' | 'orchestrator' | 'analytics';

const tabs: { id: TabId; label: string; summary: string }[] = [
  {
    id: 'outbound',
    label: 'Tổng đài gọi ra',
    summary: 'Chủ động tiếp cận khách hàng tiềm năng, tư vấn theo ngữ cảnh và ghi nhận nhu cầu.',
  },
  {
    id: 'inbound',
    label: 'Tiếp nhận 24/7',
    summary: 'Trả lời tức thì mọi cuộc gọi đến từ kho tri thức sản phẩm và chuyển máy thông minh.',
  },
  {
    id: 'orchestrator',
    label: 'Điều phối & Báo giá',
    summary: 'Tự động tạo đề xuất giá, gửi quản lý phê duyệt và chăm sóc sau cuộc gọi.',
  },
  {
    id: 'analytics',
    label: 'Hiệu suất bán hàng',
    summary: 'Theo dõi tỷ lệ kết nối, chất lượng lead và hiệu quả chuyển đổi theo thời gian thực.',
  },
];

export default function ProductShowcaseTabs() {
  const [active, setActive] = useState<TabId>('outbound');

  return (
    <div className="space-y-6">
      {/* Tab Selector Bar */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {tabs.map((tab) => {
          const isSelected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#0052cc] bg-white shadow-sm ring-1 ring-[#0052cc]/15'
                  : 'border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-semibold ${
                    isSelected ? 'text-[#0052cc]' : 'text-[#0a2540]'
                  }`}
                >
                  {tab.label}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? 'bg-[#0052cc]' : 'bg-slate-200'
                  }`}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">
                {tab.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Product Window Frame (Attio / Stripe style SaaS frame) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_-15px_rgba(10,37,64,0.12)]">
        {/* Window Chrome */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/90 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="ml-2 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
              workspace.aisales.vn / {active}
            </span>
          </div>
          <Link
            href="/sales"
            className="text-xs font-medium text-[#0052cc] hover:underline underline-offset-4"
          >
            Mở ứng dụng thật &rarr;
          </Link>
        </div>

        {/* Dynamic Product Preview Content */}
        <div className="p-5 sm:p-8 bg-[#f8fafc]/60">
          {active === 'outbound' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Call Queue */}
              <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#0a2540]">Hàng đợi gọi ra</p>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    Đang hoạt động
                  </span>
                </div>
                <div className="space-y-2">
                  {[
                    { name: 'Nguyễn Văn Minh', company: 'An Phát Logistics', status: 'Đang đàm thoại', active: true },
                    { name: 'Trần Thị Lan', company: 'TechZone Retail', status: 'Chờ gọi · 92đ', active: false },
                    { name: 'Lê Hoàng Nam', company: 'Việt Thành Group', status: 'Đã đặt lịch hẹn', active: false },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className={`rounded-lg border p-3 ${
                        item.active
                          ? 'border-blue-200 bg-blue-50/50'
                          : 'border-slate-100 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#0a2540]">{item.name}</p>
                        <span
                          className={`text-[10px] font-medium ${
                            item.active ? 'text-[#0052cc]' : 'text-slate-500'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.company}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Live Transcript */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[#0a2540]">Nguyễn Văn Minh · An Phát Logistics</p>
                    <p className="text-xs text-slate-500">Chiến dịch tư vấn gói Doanh nghiệp · Thời lượng 01:42</p>
                  </div>
                  <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
                    <span className="w-0.5 rounded-full bg-[#0052cc] animate-soundwave-1" />
                    <span className="w-0.5 rounded-full bg-[#0052cc] animate-soundwave-2" />
                    <span className="w-0.5 rounded-full bg-[#0052cc] animate-soundwave-3" />
                    <span className="w-0.5 rounded-full bg-[#0052cc] animate-soundwave-4" />
                    <span className="w-0.5 rounded-full bg-[#0052cc] animate-soundwave-5" />
                  </div>
                </div>

                <div className="space-y-3 p-5 text-xs">
                  <div className="max-w-[82%] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[#0a2540] leading-relaxed">
                    Chào anh Minh, em gọi từ bộ phận giải pháp doanh nghiệp. Em thấy bên mình vừa đăng ký tìm hiểu hệ thống tổng đài tự động cho đội ngũ 20 nhân sự kinh doanh phải không ạ?
                  </div>
                  <div className="ml-auto max-w-[78%] rounded-xl bg-[#0052cc] px-3.5 py-2.5 text-white leading-relaxed">
                    Đúng rồi em, bên anh muốn triển khai nhanh trong tháng này. Chi phí trọn gói và thời gian tích hợp CRM mất bao lâu?
                  </div>
                  <div className="max-w-[82%] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[#0a2540] leading-relaxed">
                    Dạ hệ thống triển khai hoàn chỉnh trong 3 ngày làm việc và có sẵn gói dùng thử 14 ngày. Em gửi ngay bảng báo giá chi tiết kèm ưu đãi doanh nghiệp qua email cho anh nhé.
                  </div>
                </div>

                <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-500">Mức độ quan tâm</p>
                    <p className="font-semibold text-emerald-700">Rất cao (89/100)</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-[11px] text-slate-500">Cảm xúc khách hàng</p>
                    <p className="font-semibold text-[#0a2540]">Tích cực</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-[11px] text-slate-500">Hành động tiếp theo</p>
                    <p className="font-semibold text-[#0052cc]">Gửi báo giá tự động</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === 'inbound' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#0a2540]">Tiếp nhận cuộc gọi đến</p>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#0052cc]">
                    Trả lời sau 0.4 giây
                  </span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                  <p className="font-medium text-slate-500">Câu hỏi từ khách hàng</p>
                  <p className="text-sm font-medium text-[#0a2540]">
                    &ldquo;Bên mình có hỗ trợ triển khai máy chủ nội bộ và chính sách bảo hành thế nào?&rdquo;
                  </p>
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-4 space-y-2 text-xs">
                  <p className="font-medium text-[#0052cc]">Phản hồi từ trợ lý tổng đài</p>
                  <p className="leading-relaxed text-[#0a2540]">
                    Hệ thống hỗ trợ triển khai hoàn toàn độc lập trên hạ tầng nội bộ doanh nghiệp, mã hóa dữ liệu đầu cuối và cam kết hỗ trợ kỹ thuật 24/7 trong suốt thời gian hợp đồng.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <p className="text-sm font-semibold text-[#0a2540]">Nguồn tri thức đối chiếu</p>
                <div className="space-y-2.5 text-xs">
                  {[
                    { doc: 'Chính sách triển khai On-Premise & Bảo mật', match: 'Độ khớp 97%' },
                    { doc: 'Cam kết SLA & Hỗ trợ doanh nghiệp 24/7', match: 'Độ khớp 94%' },
                    { doc: 'Quy trình chuyển máy sang chuyên viên cấp cao', match: 'Sẵn sàng' },
                  ].map((src) => (
                    <div
                      key={src.doc}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <span className="font-medium text-[#0a2540]">{src.doc}</span>
                      <span className="shrink-0 ml-2 font-mono text-[11px] text-emerald-700">
                        {src.match}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === 'orchestrator' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#0a2540]">Đề xuất báo giá chờ quản lý duyệt</p>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-200">
                    Chờ phê duyệt
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-slate-500">Khách hàng</p>
                    <p className="mt-0.5 font-semibold text-[#0a2540]">An Phát Logistics</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Gói dịch vụ</p>
                    <p className="mt-0.5 font-semibold text-[#0a2540]">Enterprise 12 tháng</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Chiết khấu</p>
                    <p className="mt-0.5 font-semibold text-[#0052cc]">12%</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Giá trị sau giảm</p>
                    <p className="mt-0.5 font-semibold text-[#0a2540] tabular-nums">52.800.000đ</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">
                    Tự động gửi email &amp; cập nhật CRM ngay sau khi duyệt
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
                      Từ chối
                    </span>
                    <span className="rounded-md bg-[#0052cc] px-3 py-1.5 text-xs font-medium text-white">
                      Phê duyệt báo giá
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <p className="text-sm font-semibold text-[#0a2540]">Chuỗi tác vụ tự động</p>
                <div className="space-y-2.5 text-xs">
                  {[
                    { step: '1. Phân tích ngữ cảnh cuộc gọi', state: 'Hoàn tất' },
                    { step: '2. Tính toán chiết khấu theo hạn mức', state: 'Hoàn tất' },
                    { step: '3. Tạo phiếu duyệt cho Quản lý', state: 'Đang chờ' },
                    { step: '4. Gửi báo giá & lên lịch chăm sóc', state: 'Tự động tiếp theo' },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <span className="font-medium text-[#0a2540]">{s.step}</span>
                      <span className="text-[11px] text-slate-500">{s.state}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === 'analytics' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {[
                  { label: 'Cuộc gọi trong tuần', value: '1.284', delta: '+18%' },
                  { label: 'Tỷ lệ kết nối', value: '74.2%', delta: '+6.4%' },
                  { label: 'Khách hàng tiềm năng cao', value: '312', delta: '+24%' },
                  { label: 'Thời gian phản hồi TB', value: '0.42s', delta: 'Ổn định' },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">{m.label}</p>
                    <p className="mt-1.5 text-xl font-semibold text-[#0a2540] tabular-nums">{m.value}</p>
                    <p className="mt-1 text-[11px] font-medium text-emerald-700">{m.delta}</p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#0a2540]">Phễu chuyển đổi khách hàng</p>
                  <span className="text-xs text-slate-500">30 ngày gần nhất</span>
                </div>
                <div className="space-y-3 text-xs">
                  {[
                    { stage: 'Tiếp nhận đa kênh', count: '1.284', width: '100%' },
                    { stage: 'Đã tư vấn qua Voice AI', count: '952', width: '74%' },
                    { stage: 'Đạt chuẩn Hot Lead (≥ 75đ)', count: '312', width: '48%' },
                    { stage: 'Đã duyệt báo giá & Chốt đơn', count: '118', width: '28%' },
                  ].map((row) => (
                    <div key={row.stage} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#0a2540]">{row.stage}</span>
                        <span className="font-mono text-slate-600 tabular-nums">{row.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0052cc]"
                          style={{ width: row.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
