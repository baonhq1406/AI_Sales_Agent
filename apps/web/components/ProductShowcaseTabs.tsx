'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ProductShowcaseTabs() {
  const [quoteStatus, setQuoteStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');

  return (
    <div className="grid grid-cols-1 divide-y divide-slate-200/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
      {/* Left 7 Cols: Visual Conversion Chart */}
      <div className="lg:col-span-7 p-6 sm:p-10 bg-white flex flex-col justify-between space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#0f172a]">
              Hiệu suất chuyển đổi trực tiếp
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi tỷ lệ chốt đơn và chất lượng khách hàng theo thời gian thực.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="shrink-0 text-xs font-semibold text-[#0369a1] hover:underline underline-offset-4"
          >
            Xem chi tiết &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight text-[#020617] tabular-nums">
                34.8%
              </span>
              <span className="rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                +12.4%
              </span>
            </div>
            <span className="text-xs text-slate-500">30 ngày gần nhất</span>
          </div>

          <svg
            viewBox="0 0 420 120"
            className="w-full h-32 overflow-visible"
            role="img"
            aria-label="Biểu đồ tỷ lệ chuyển đổi"
          >
            <defs>
              <linearGradient id="skyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0369a1" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="25" x2="420" y2="25" stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1="0" y1="65" x2="420" y2="65" stroke="#e2e8f0" strokeDasharray="3 3" />
            <line x1="0" y1="105" x2="420" y2="105" stroke="#e2e8f0" />
            <path
              d="M0 94 L60 84 L120 78 L180 66 L240 54 L300 44 L360 28 L420 16 L420 105 L0 105 Z"
              fill="url(#skyAreaGrad)"
            />
            <path
              d="M0 94 L60 84 L120 78 L180 66 L240 54 L300 44 L360 28 L420 16"
              fill="none"
              stroke="#0369a1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="420" cy="16" r="4.5" fill="#0369a1" />
            <circle cx="420" cy="16" r="9" fill="#0369a1" fillOpacity="0.18" />
          </svg>

          <div className="grid grid-cols-3 gap-3 pt-1 text-center">
            <div className="rounded-lg border border-slate-200 bg-white py-2.5 px-2">
              <p className="text-base font-bold text-[#0f172a] tabular-nums">0.4s</p>
              <p className="text-[11px] text-slate-500">Phản hồi thoại</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white py-2.5 px-2">
              <p className="text-base font-bold text-[#0f172a] tabular-nums">24/7</p>
              <p className="text-[11px] text-slate-500">Trực tổng đài</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white py-2.5 px-2">
              <p className="text-base font-bold text-[#0f172a] tabular-nums">100%</p>
              <p className="text-[11px] text-slate-500">Đồng bộ CRM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Interactive 1-Click Quote Approval */}
      <div className="lg:col-span-5 p-6 sm:p-10 bg-[#f8fafc]/60 flex flex-col justify-between space-y-6">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#0f172a]">
            Duyệt báo giá 1 chạm
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Bấm thử nút bên dưới để xem quy trình phê duyệt.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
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
                ? 'Đã duyệt'
                : quoteStatus === 'rejected'
                  ? 'Từ chối'
                  : 'Chờ duyệt'}
            </span>
          </div>

          <div className="space-y-2 border-y border-slate-100 py-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Khách hàng</span>
              <span className="font-semibold text-[#0f172a]">An Phát Logistics</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Chiết khấu</span>
              <span className="font-semibold text-[#0369a1]">12%</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-medium text-slate-700">Giá trị</span>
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
                className="text-xs text-slate-400 hover:text-slate-700 px-1 cursor-pointer"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
