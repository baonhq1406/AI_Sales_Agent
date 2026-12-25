'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ProductShowcaseTabs() {
  const [quoteStatus, setQuoteStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [selectedCallIdx, setSelectedCallIdx] = useState(0);

  const calls = [
    {
      name: 'Nguyễn Văn Minh',
      company: 'An Phát Logistics',
      duration: '01:42',
      score: 89,
      intent: 'Yêu cầu báo giá Enterprise',
      excerpt:
        'Bên anh cần triển khai tổng đài tự động cho 20 nhân sự kinh doanh trong tháng này, chi phí trọn gói và tích hợp CRM thế nào?',
      reply:
        'Hệ thống triển khai hoàn chỉnh trong 3 ngày làm việc, hỗ trợ dùng thử 14 ngày miễn phí và đồng bộ CRM hai chiều. Em gửi bảng báo giá chi tiết qua email cho anh ngay nhé.',
    },
    {
      name: 'Trần Thị Lan',
      company: 'TechZone Retail',
      duration: '01:15',
      score: 94,
      intent: 'Hỏi tồn kho & đặt hàng',
      excerpt:
        'Cửa hàng ở Đà Nẵng hiện còn iPhone 16 Pro Max 256GB Titan Sa Mạc không, có hỗ trợ trả góp 0% không em?',
      reply:
        'Dạ chi nhánh Đà Nẵng hiện còn sẵn 4 máy màu Titan Sa Mạc, hỗ trợ trả góp 0% qua thẻ tín dụng và giao nhanh trong 2 giờ. Em giữ máy theo số điện thoại của chị nhé.',
    },
  ];

  const activeCall = calls[selectedCallIdx];

  return (
    <div className="divide-y divide-slate-200/80">
      {/* Row 1: Asymmetric 7 / 5 Architectural Split */}
      <div className="grid grid-cols-1 divide-y divide-slate-200/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left 7 Cols: Interactive Call Intelligence Console */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6 bg-white">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold tracking-tight text-[#0f172a]">
                Tổng đài Voice AI nghe gọi hai chiều
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-slate-600">
                Chủ động gọi ra sàng lọc khách hàng và tiếp nhận cuộc gọi đến 24/7, trích xuất ý định mua hàng ngay trong lúc đàm thoại.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 self-start">
              {calls.map((c, idx) => (
                <button
                  key={c.company}
                  type="button"
                  onClick={() => setSelectedCallIdx(idx)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedCallIdx === idx
                      ? 'bg-white text-[#0f172a] shadow-2xs'
                      : 'text-slate-500 hover:text-[#0f172a]'
                  }`}
                >
                  {idx === 0 ? 'B2B SaaS' : 'Bán lẻ'}
                </button>
              ))}
            </div>
          </div>

          {/* Crisp Interactive Call Surface */}
          <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0369a1] text-xs font-semibold text-white">
                  {activeCall.name.split(' ').slice(-1)[0][0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">{activeCall.name}</p>
                  <p className="text-xs text-slate-500">
                    {activeCall.company} · Thời lượng {activeCall.duration}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-end gap-[3px] h-5" aria-hidden="true">
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-1" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-2" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-3" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-4" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-5" />
                  <span className="w-[2px] rounded-full bg-[#0369a1] animate-soundwave-6" />
                </div>
                <span className="rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                  {activeCall.score}/100
                </span>
              </div>
            </div>

            <div className="space-y-3 text-[13px] leading-relaxed">
              <div className="rounded-lg bg-white border border-slate-200/90 px-3.5 py-2.5 text-slate-700">
                <span className="block text-[11px] font-semibold text-slate-400 mb-0.5">
                  Khách hàng
                </span>
                {activeCall.excerpt}
              </div>
              <div className="rounded-lg bg-[#f0f9ff] border border-sky-200/80 px-3.5 py-2.5 text-[#0f172a]">
                <span className="block text-[11px] font-semibold text-[#0369a1] mb-0.5">
                  Trợ lý Voice AI · Phản hồi 0.42s
                </span>
                {activeCall.reply}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-slate-500">
                Ý định ghi nhận: <strong className="text-[#0f172a]">{activeCall.intent}</strong>
              </span>
              <Link
                href="/sales"
                className="font-semibold text-[#0369a1] hover:underline underline-offset-4"
              >
                Gọi thử trong Workspace &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Real SVG Conversion Trend & Response Telemetry */}
        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-[#f8fafc]/60 space-y-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold tracking-tight text-[#0f172a]">
              Tăng tỷ lệ kết nối và chuyển đổi thực tế
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Liên hệ khách hàng ngay trong phút đầu tiên sau khi phát sinh nhu cầu, chấm điểm tiềm năng tự động theo từng lượt hội thoại.
            </p>
          </div>

          {/* Crisp Custom SVG Area Chart (Stripe / Mercury style) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Tỷ lệ khách hàng đủ chuẩn chốt đơn</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-[#0f172a] tabular-nums">
                  34.8%
                </p>
              </div>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                +12.4% tháng này
              </span>
            </div>

            <svg
              viewBox="0 0 320 110"
              className="w-full h-28 overflow-visible"
              role="img"
              aria-label="Biểu đồ xu hướng tăng trưởng tỷ lệ chuyển đổi"
            >
              <defs>
                <linearGradient id="skyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0369a1" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0369a1" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Subtle Horizontal Guides */}
              <line x1="0" y1="25" x2="320" y2="25" stroke="#e2e8f0" strokeDasharray="3 3" />
              <line x1="0" y1="60" x2="320" y2="60" stroke="#e2e8f0" strokeDasharray="3 3" />
              <line x1="0" y1="95" x2="320" y2="95" stroke="#e2e8f0" />

              {/* Area Fill */}
              <path
                d="M0 86 L45 78 L90 72 L135 64 L180 52 L225 46 L270 30 L320 18 L320 95 L0 95 Z"
                fill="url(#skyAreaGrad)"
              />
              {/* Crisp Data Line */}
              <path
                d="M0 86 L45 78 L90 72 L135 64 L180 52 L225 46 L270 30 L320 18"
                fill="none"
                stroke="#0369a1"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Highlighted Endpoint */}
              <circle cx="320" cy="18" r="4" fill="#0369a1" />
              <circle cx="320" cy="18" r="8" fill="#0369a1" fillOpacity="0.18" />
            </svg>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Tuần 1</span>
              <span>Tuần 2</span>
              <span>Tuần 3</span>
              <span>Tuần 4</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Asymmetric 5 / 7 Architectural Split */}
      <div className="grid grid-cols-1 divide-y divide-slate-200/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left 5 Cols: Interactive Human-in-the-Loop Quote Approval Slip */}
        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-[#f8fafc]/60 space-y-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold tracking-tight text-[#0f172a]">
              Phê duyệt báo giá có kiểm soát
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Khi khách hàng đề xuất chiết khấu vượt hạn mức, hệ thống tự động lập phiếu trình quản lý duyệt chỉ với một lần bấm.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-slate-500">QT-2026-084</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  quoteStatus === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : quoteStatus === 'rejected'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {quoteStatus === 'approved'
                  ? 'Đã phê duyệt'
                  : quoteStatus === 'rejected'
                    ? 'Đã từ chối'
                    : 'Chờ quản lý duyệt'}
              </span>
            </div>

            <div className="space-y-2 border-y border-slate-100 py-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Doanh nghiệp</span>
                <span className="font-semibold text-[#0f172a]">An Phát Logistics</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gói đề xuất</span>
                <span className="font-medium text-[#0f172a]">Enterprise · 12 tháng</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chiết khấu đề nghị</span>
                <span className="font-semibold text-[#0369a1]">12%</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-medium text-slate-700">Tổng giá trị</span>
                <span className="font-mono text-sm font-bold text-[#0f172a] tabular-nums">
                  52.800.000đ
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuoteStatus('approved')}
                className="flex-1 rounded-lg bg-[#0369a1] py-2 text-xs font-semibold text-white hover:bg-[#075985] transition-colors cursor-pointer"
              >
                Phê duyệt
              </button>
              <button
                type="button"
                onClick={() => setQuoteStatus('rejected')}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Từ chối
              </button>
              {quoteStatus !== 'pending' && (
                <button
                  type="button"
                  onClick={() => setQuoteStatus('pending')}
                  className="text-xs font-medium text-slate-400 hover:text-slate-700 px-1.5 cursor-pointer"
                  title="Đặt lại"
                >
                  Đặt lại
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 7 Cols: Knowledge Grounding & Multi-Channel Operations */}
        <div className="lg:col-span-7 p-6 sm:p-10 bg-white space-y-6">
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold tracking-tight text-[#0f172a]">
              Trả lời chuẩn xác từ kho tri thức nội bộ của doanh nghiệp
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600">
              Mọi câu trả lời về giá bán, tồn kho, bảo hành hay điều khoản hợp đồng đều được đối chiếu trực tiếp với tài liệu chuẩn hóa, kèm phân quyền truy cập chặt chẽ theo từng vai trò.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 divide-y divide-slate-200/80">
            {[
              {
                channel: 'Bảng giá & Chính sách chiết khấu',
                detail: 'Tự động tra cứu hạn mức giảm giá và điều kiện hợp đồng năm',
                status: 'Đã xác thực',
              },
              {
                channel: 'Danh mục sản phẩm & Tồn kho chi nhánh',
                detail: 'Cập nhật giá niêm yết, khuyến mãi và tình trạng hàng tại Hà Nội, Đà Nẵng, TP.HCM',
                status: 'Đồng bộ trực tiếp',
              },
              {
                channel: 'Quy trình chuyển tiếp chuyên viên',
                detail: 'Phát hiện câu hỏi nhạy cảm hoặc khiếu nại để nối máy nhân sự ngay lập tức',
                status: 'Tự động 24/7',
              },
            ].map((row) => (
              <div
                key={row.channel}
                className="flex flex-col gap-2 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[#0f172a]">{row.channel}</p>
                  <p className="text-xs text-slate-500">{row.detail}</p>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
