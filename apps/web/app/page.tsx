import Link from 'next/link';
import InteractiveAiConsole from '@/components/InteractiveAiConsole';
import ProductShowcaseTabs from '@/components/ProductShowcaseTabs';

const valueHighlights = [
  {
    value: '< 0.5s',
    label: 'Thời gian phản hồi giọng nói',
    detail: 'Đàm thoại tự nhiên, không độ trễ khó chịu.',
  },
  {
    value: '24/7',
    label: 'Tiếp nhận cuộc gọi liên tục',
    detail: 'Không bỏ lỡ khách hàng ngoài giờ hành chính.',
  },
  {
    value: '3x',
    label: 'Tốc độ xử lý báo giá',
    detail: 'Tự động tổng hợp nhu cầu và trình quản lý duyệt.',
  },
  {
    value: '100%',
    label: 'Chủ động dữ liệu nội bộ',
    detail: 'Hỗ trợ triển khai độc lập trên hạ tầng riêng.',
  },
];

const useCases = [
  {
    sector: 'Doanh nghiệp B2B & SaaS',
    title: 'Sàng lọc khách hàng tiềm năng và đặt lịch demo tự động',
    description:
      'Chủ động liên hệ ngay khi khách hàng điền form, khai thác ngân sách, quy mô đội ngũ và chuyển lịch hẹn kèm tóm tắt cuộc gọi cho bộ phận kinh doanh.',
  },
  {
    sector: 'Bán lẻ & Chuỗi cửa hàng',
    title: 'Tư vấn tồn kho, giá bán và chính sách bảo hành theo thời gian thực',
    description:
      'Tra cứu trực tiếp danh mục sản phẩm và tồn kho từng chi nhánh trong lúc trò chuyện, hỗ trợ chốt đơn và gửi thông tin xác nhận ngay lập tức.',
  },
  {
    sector: 'Tài chính & Dịch vụ',
    title: 'Tổng đài chăm sóc khách hàng và gia hạn hợp đồng chủ động',
    description:
      'Nhắc lịch gia hạn, giải đáp câu hỏi thường gặp theo tài liệu chuẩn hóa và chuyển tiếp mượt mà sang nhân viên tư vấn khi cần xử lý chuyên sâu.',
  },
];

const enterpriseStandards = [
  {
    title: 'Phân quyền chặt chẽ theo vai trò',
    description:
      'Tách biệt quyền truy cập giữa Quản trị viên và Nhân viên kinh doanh, kiểm soát toàn bộ thao tác duyệt báo giá và dữ liệu khách hàng.',
  },
  {
    title: 'Kho tri thức chính xác theo tài liệu thật',
    description:
      'Mọi câu trả lời của tổng đài đều đối chiếu trực tiếp với bảng giá, chính sách và tài liệu doanh nghiệp, hạn chế tối đa sai lệch thông tin.',
  },
  {
    title: 'Tích hợp linh hoạt với hệ thống sẵn có',
    description:
      'Kết nối dễ dàng với CRM, Email, Webhook và quy trình nội bộ thông qua cổng API chuẩn hóa, không làm gián đoạn vận hành hiện tại.',
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#f6f9fc]">
      {/* Hero Section */}
      <section className="relative border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Editorial Hero */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1 text-xs font-medium text-[#0052cc]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0052cc]" />
                <span>Giải pháp Tổng đài Voice AI &amp; Bán hàng Doanh nghiệp</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-[#0a2540] sm:text-5xl lg:leading-[1.12]">
                Tự động hóa mọi cuộc gọi tư vấn và tăng tốc doanh số
              </h1>

              <p className="max-w-xl text-base sm:text-[17px] leading-relaxed text-[#425466]">
                Tiếp cận khách hàng tiềm năng bằng giọng nói tự nhiên, giải đáp chính xác từ kho tri thức nội bộ và điều phối báo giá khép kín — tất cả trên một nền tảng duy nhất.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/sales"
                  className="inline-flex items-center justify-center rounded-lg bg-[#0052cc] px-5 py-3 text-sm font-medium text-white shadow-xs hover:bg-[#0747a6] transition-colors"
                >
                  Bắt đầu với Sales Workspace
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-[#0a2540] hover:bg-slate-50 transition-colors"
                >
                  Đăng ký tư vấn giải pháp
                </Link>
              </div>

              <p className="text-xs text-slate-500">
                Trải nghiệm trực tiếp ngay bên cạnh hoặc{' '}
                <Link href="/login" className="font-medium text-[#0052cc] hover:underline underline-offset-4">
                  đăng nhập tài khoản dùng thử
                </Link>
                .
              </p>
            </div>

            {/* Right Interactive Live Product Demo */}
            <div className="lg:col-span-6">
              <InteractiveAiConsole />
            </div>
          </div>
        </div>
      </section>

      {/* Key Value Metrics */}
      <section className="border-b border-slate-200 bg-[#f6f9fc]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {valueHighlights.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-3xl font-semibold tracking-tight text-[#0a2540] tabular-nums">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-[#0a2540]">{item.label}</p>
                <p className="text-xs leading-relaxed text-slate-500">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Product Showcase (Switchable SaaS Views) */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0052cc]">
              Khám phá nền tảng
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
              Một không gian làm việc thống nhất cho toàn bộ quy trình bán hàng
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#425466]">
              Từ cuộc gọi đầu tiên đến lúc phê duyệt báo giá và theo dõi hiệu suất — mọi dữ liệu được đồng bộ liền mạch theo thời gian thực.
            </p>
          </div>

          <ProductShowcaseTabs />
        </div>
      </section>

      {/* Industry Use Cases */}
      <section className="bg-[#f6f9fc] py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0052cc]">
              Ứng dụng thực tế
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
              Thiết kế linh hoạt cho nhiều mô hình kinh doanh
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {useCases.map((uc) => (
              <div
                key={uc.sector}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#0052cc]">
                    {uc.sector}
                  </span>
                  <h3 className="text-base font-semibold leading-snug text-[#0a2540]">
                    {uc.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#425466]">{uc.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    href="/sales"
                    className="text-xs font-medium text-[#0052cc] hover:underline underline-offset-4"
                  >
                    Xem kịch bản mẫu &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Trust & Readiness */}
      <section className="bg-white py-20 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0052cc]">
                Tiêu chuẩn doanh nghiệp
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#0a2540] sm:text-3xl">
                An toàn, chính xác và sẵn sàng mở rộng
              </h2>
              <p className="text-sm leading-relaxed text-[#425466]">
                Kiến trúc hướng doanh nghiệp giúp kiểm soát hoàn toàn dữ liệu khách hàng, chất lượng hội thoại và quy trình phê duyệt nội bộ.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {enterpriseStandards.map((item) => (
                <div key={item.title} className="rounded-xl border border-slate-200 bg-[#f6f9fc] p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-[#0a2540]">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-[#425466]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#0052cc] to-[#0747a6] p-8 sm:p-12 text-white shadow-sm">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight">
                Sẵn sàng nâng cấp quy trình bán hàng của đội ngũ?
              </h2>
              <p className="text-sm text-blue-100 leading-relaxed">
                Truy cập ngay Sales Workspace để thử tổng đài Voice AI, xem hồ sơ khách hàng 360 và theo dõi báo cáo hiệu suất trực tiếp.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/sales"
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#0052cc] hover:bg-blue-50 transition-colors"
              >
                Mở Sales Workspace
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/20 transition-colors"
              >
                Liên hệ tư vấn
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
