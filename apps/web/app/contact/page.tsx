import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from './ContactForm';

export const metadata: Metadata = {
  title: 'Tiếp nhận nhu cầu khách hàng | AI Sales Agent',
  description:
    'Gửi yêu cầu tư vấn hoặc báo giá. Thông tin được tự động chuẩn hóa, khử trùng lặp và đồng bộ về Sales Workspace.',
};

export default function ContactPage() {
  return (
    <main className="min-h-[calc(100vh-140px)] bg-[#fafafa] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <section className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium text-zinc-500">
                Cổng tiếp nhận đa kênh · WF-07
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
                Gửi yêu cầu tư vấn và báo giá
              </h1>
              <p className="text-sm leading-relaxed text-zinc-600">
                Yêu cầu được tự động khử trùng lặp, lưu vào PostgreSQL và phân luồng sang đội ngũ kinh doanh hoặc tổng đài Voice AI trong thời gian thực.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
              <div className="flex items-center justify-between px-4 py-3 text-xs">
                <span className="text-zinc-500">Thời gian tiếp nhận SLA</span>
                <span className="font-mono font-medium text-zinc-950">&lt; 350ms</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-xs">
                <span className="text-zinc-500">Chống trùng lặp dữ liệu</span>
                <span className="font-mono font-medium text-zinc-950">SHA-256 Deduplication</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-xs">
                <span className="text-zinc-500">Lưu trữ &amp; tìm kiếm</span>
                <span className="font-mono font-medium text-zinc-950">PostgreSQL 17 · pgvector</span>
              </div>
            </div>

            <div className="pt-2 text-xs text-zinc-500">
              Dành cho nhân viên nội bộ:{' '}
              <Link href="/sales" className="font-medium text-zinc-950 underline underline-offset-4 hover:text-blue-600">
                Mở Sales Workspace
              </Link>
            </div>
          </section>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  );
}
