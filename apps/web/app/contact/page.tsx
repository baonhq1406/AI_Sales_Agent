import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'Liên hệ tư vấn giải pháp | AI Sales Agent',
  description:
    'Đăng ký tư vấn triển khai tổng đài Voice AI và tự động hóa bán hàng cho doanh nghiệp của bạn.',
};

export default function ContactPage() {
  return (
    <main className="bg-[#f8fafc]">
      <div className="mx-auto min-h-[calc(100vh-140px)] max-w-[1240px] border-x border-slate-200/80 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left Column: Real Commercial Sales Contact Narrative */}
          <section className="lg:col-span-5 p-6 sm:p-10 lg:py-14 space-y-8 bg-[#f8fafc]/60">
            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#020617]">
                Liên hệ đội ngũ tư vấn giải pháp
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                Chia sẻ quy mô đội ngũ và nhu cầu vận hành của bạn. Chuyên viên của chúng tôi sẽ liên hệ phản hồi trong vòng 15 phút làm việc và chuẩn bị kịch bản demo riêng.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
              <div className="px-4 py-3.5">
                <p className="text-xs font-semibold text-[#0f172a]">Thời gian phản hồi</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ghi nhận tự động tức thì và kết nối chuyên viên tư vấn trong 15 phút.
                </p>
              </div>
              <div className="px-4 py-3.5">
                <p className="text-xs font-semibold text-[#0f172a]">Tùy chỉnh theo ngành hàng</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Hỗ trợ sẵn bộ kịch bản cho B2B SaaS, chuỗi bán lẻ và chăm sóc khách hàng.
                </p>
              </div>
              <div className="px-4 py-3.5">
                <p className="text-xs font-semibold text-[#0f172a]">Triển khai linh hoạt</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Sẵn sàng chạy trên Cloud riêng hoặc máy chủ nội bộ (On-Premise).
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Đã có tài khoản doanh nghiệp?{' '}
              <Link
                href="/sales"
                className="font-semibold text-[#0369a1] hover:underline underline-offset-4"
              >
                Truy cập Sales Workspace &rarr;
              </Link>
            </div>
          </section>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:py-14 bg-white">
            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  );
}
