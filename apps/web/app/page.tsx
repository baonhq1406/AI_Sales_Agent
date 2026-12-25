import Link from 'next/link';
import InteractiveAiConsole from '@/components/InteractiveAiConsole';
import ProductShowcaseTabs from '@/components/ProductShowcaseTabs';

const quickActions = [
  {
    href: '/sales',
    title: 'Gọi tư vấn AI',
    subtitle: 'Quay số & đàm thoại 2 chiều',
    iconBg: 'bg-sky-50 text-[#0369a1] border-sky-200/70',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
  },
  {
    href: '/sales',
    title: 'Khách hàng 360',
    subtitle: 'Hồ sơ & điểm tiềm năng',
    iconBg: 'bg-teal-50 text-teal-700 border-teal-200/70',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    href: '/sales',
    title: 'Duyệt báo giá',
    subtitle: 'Phê duyệt chiết khấu 1 chạm',
    iconBg: 'bg-amber-50 text-amber-700 border-amber-200/70',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    href: '/dashboard',
    title: 'Báo cáo hiệu suất',
    subtitle: 'Biểu đồ & phân tích AI',
    iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#f8fafc]">
      <div className="mx-auto max-w-[1240px] border-x border-slate-200/80 bg-white">
        {/* Centered, Effortless, Scannable Hero (Attio + ElevenLabs + Stripe inspired) */}
        <section className="relative overflow-hidden border-b border-slate-200/80">
          {/* Subtle Daylight Atmospheric Wash (clean light mode, no neon) */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(14, 165, 233, 0.12), transparent 70%), radial-gradient(ellipse 50% 40% at 85% 15%, rgba(20, 184, 166, 0.08), transparent 65%)',
            }}
          />

          <div className="relative px-6 pt-12 pb-14 sm:px-10 lg:pt-16 lg:pb-16">
            {/* Short, 1-Second Scan Headline */}
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <h1 className="text-4xl font-bold tracking-[-0.03em] text-[#020617] sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
                Tổng đài Voice AI bán hàng
              </h1>

              <p className="text-base sm:text-lg text-slate-600">
                Nghe gọi tự động, tư vấn theo kho tri thức và chốt đơn nhanh hơn.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/sales"
                  className="inline-flex items-center justify-center rounded-lg bg-[#0369a1] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#075985] transition-colors"
                >
                  Mở Workspace
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors"
                >
                  Liên hệ tư vấn
                </Link>
              </div>
            </div>

            {/* 4 Instant Visual Quick-Access Shortcuts (Find what you need in 1 glance) */}
            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 lg:grid-cols-4">
              {quickActions.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white/90 p-3.5 shadow-2xs hover:border-[#0369a1]/50 hover:shadow-xs transition-all"
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${item.iconBg}`}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#0f172a] group-hover:text-[#0369a1] transition-colors">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Full-Width Interactive Voice Studio Stage (ElevenLabs-style) */}
            <div className="mx-auto mt-10 max-w-5xl">
              <InteractiveAiConsole />
            </div>
          </div>
        </section>

        {/* Compact Interactive Chart + 1-Click Approval Band */}
        <section className="border-b border-slate-200/80">
          <ProductShowcaseTabs />
        </section>

        {/* Clean Bottom CTA */}
        <section className="px-6 py-12 sm:px-10 bg-[#f8fafc]/70">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#020617]">
                Bắt đầu sử dụng ngay hôm nay
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Mở Workspace để gọi thử tổng đài Voice AI hoặc xem báo cáo hiệu suất.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Link
                href="/sales"
                className="rounded-lg bg-[#0369a1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#075985] transition-colors"
              >
                Vào Workspace
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors"
              >
                Đăng nhập
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
