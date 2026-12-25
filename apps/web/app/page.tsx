import Link from 'next/link';
import InteractiveAiConsole from '@/components/InteractiveAiConsole';
import ProductShowcaseTabs from '@/components/ProductShowcaseTabs';

const sectors = [
  {
    name: 'Doanh nghiệp B2B & SaaS',
    summary:
      'Gọi sàng lọc khách hàng ngay khi phát sinh form đăng ký, khai thác ngân sách và tự động đặt lịch demo cho đội ngũ kinh doanh.',
  },
  {
    name: 'Bán lẻ & Chuỗi công nghệ',
    summary:
      'Tra cứu giá bán, khuyến mãi và tồn kho theo từng chi nhánh trong lúc trò chuyện, hỗ trợ giữ hàng và chốt đơn tức thì.',
  },
  {
    name: 'Dịch vụ & Gia hạn hợp đồng',
    summary:
      'Chủ động nhắc lịch gia hạn, giải đáp chính sách từ tài liệu nội bộ và chuyển tiếp nhân sự khi phát sinh yêu cầu đặc biệt.',
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#f8fafc]">
      {/* Continuous Swiss / Stripe Architectural Guide-Rail Container */}
      <div className="mx-auto max-w-[1240px] border-x border-slate-200/80 bg-white">
        {/* Hero Section */}
        <section className="relative border-b border-slate-200/80 bg-arch-dots">
          <div className="bg-gradient-to-b from-white/95 via-white/90 to-white px-6 pt-14 pb-16 sm:px-10 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left Editorial Hero */}
              <div className="lg:col-span-6 space-y-6">
                <h1 className="text-balance text-4xl font-semibold tracking-[-0.03em] text-[#020617] sm:text-5xl lg:text-[50px] lg:leading-[1.12]">
                  Tổng đài Voice AI cho đội ngũ bán hàng.{' '}
                  <span className="text-slate-500">
                    Chủ động tư vấn, chốt đơn nhanh và đồng bộ mọi dữ liệu.
                  </span>
                </h1>

                <p className="max-w-lg text-base leading-[1.65] text-slate-600">
                  Nghe gọi hai chiều bằng giọng nói tự nhiên, tra cứu chính xác tài liệu sản phẩm và điều phối quy trình duyệt báo giá trên một không gian làm việc thống nhất.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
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

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-5 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Phản hồi thoại dưới 0.5 giây
                  </span>
                  <span>Triển khai linh hoạt trên hạ tầng riêng</span>
                  <span>Phân quyền quản trị chặt chẽ</span>
                </div>
              </div>

              {/* Right Live Interactive Product Console */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl shadow-elevated">
                  <InteractiveAiConsole />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section Intro Divider */}
        <section className="border-b border-slate-200/80 px-6 py-12 sm:px-10 lg:py-16">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7 space-y-2">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#020617] sm:text-3xl">
                Thiết kế cho vận hành bán hàng tốc độ cao
              </h2>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
                Mọi tương tác thoại, lịch sử khách hàng 360 và phê duyệt báo giá đều gắn kết liền mạch — bấm trực tiếp vào từng khối bên dưới để xem cách hệ thống xử lý.
              </p>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <Link
                href="/dashboard"
                className="inline-flex items-center text-sm font-semibold text-[#0369a1] hover:underline underline-offset-4"
              >
                Xem bảng báo cáo hiệu suất trực tiếp &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* Asymmetric Interactive Architectural Bento Showcase */}
        <section className="border-b border-slate-200/80">
          <ProductShowcaseTabs />
        </section>

        {/* Industry Applications — Clean Hairline 3-Column Architectural Band */}
        <section className="border-b border-slate-200/80">
          <div className="border-b border-slate-200/80 px-6 py-10 sm:px-10">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-[#020617] sm:text-2xl">
              Ứng dụng linh hoạt theo mô hình kinh doanh
            </h2>
          </div>
          <div className="grid grid-cols-1 divide-y divide-slate-200/80 md:grid-cols-3 md:divide-x md:divide-y-0">
            {sectors.map((sector) => (
              <div key={sector.name} className="p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-white hover:bg-slate-50/50 transition-colors">
                <div className="space-y-2.5">
                  <h3 className="text-base font-bold text-[#0f172a]">{sector.name}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{sector.summary}</p>
                </div>
                <Link
                  href="/sales"
                  className="text-xs font-semibold text-[#0369a1] hover:underline underline-offset-4"
                >
                  Thử kịch bản thực tế &rarr;
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Final Clean Conversion Band */}
        <section className="px-6 py-16 sm:px-10 lg:py-20 bg-[#f8fafc]/70">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#020617] sm:text-3xl">
                Trải nghiệm ngay trên dữ liệu thực tế của hệ thống
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                Đăng nhập nhanh bằng tài khoản quản trị hoặc nhân viên kinh doanh để gọi thử tổng đài Voice AI và kiểm tra quy trình duyệt báo giá.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/sales"
                className="rounded-lg bg-[#0369a1] px-5 py-3 text-sm font-semibold text-white hover:bg-[#075985] transition-colors"
              >
                Vào Sales Workspace
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#0f172a] hover:bg-slate-50 transition-colors"
              >
                Đăng nhập tài khoản
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
