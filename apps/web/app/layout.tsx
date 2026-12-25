import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import Navbar from '@/components/Navbar';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AI Sales Agent — Nền tảng Tổng đài Voice AI & Vận hành Bán hàng',
  description:
    'Tự động hóa cuộc gọi tư vấn hai chiều, quản trị khách hàng 360, phê duyệt báo giá và phân tích hiệu suất kinh doanh cho doanh nghiệp.',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="flex min-h-screen flex-col bg-[#f8fafc] text-[#020617] antialiased selection:bg-[#0369a1] selection:text-white">
        <Navbar />
        <div className="flex-1">{children}</div>

        <footer className="mt-auto w-full border-t border-slate-200 bg-white text-slate-600">
          <div className="mx-auto max-w-[1240px] border-x border-slate-200/80 px-6 py-14 sm:px-10">
            <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
              <div className="col-span-2 md:col-span-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0369a1] text-white">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h3l2.5-6 4 12 2.5-6H20" />
                    </svg>
                  </div>
                  <span className="text-[15px] font-bold tracking-tight text-[#0f172a]">
                    AI Sales Agent
                  </span>
                </div>
                <p className="max-w-xs text-[13px] leading-relaxed text-slate-500">
                  Hạ tầng tổng đài Voice AI và tự động hóa quy trình bán hàng dành cho đội ngũ kinh doanh hiện đại.
                </p>
                <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  <span>Hệ thống trực tuyến · 99.9% uptime</span>
                </div>
              </div>

              <div className="md:col-span-2 space-y-3">
                <p className="text-xs font-semibold text-[#0f172a]">Sản phẩm</p>
                <ul className="space-y-2.5 text-[13px] text-slate-500">
                  <li>
                    <Link href="/sales" className="hover:text-[#0369a1] transition-colors">
                      Tổng đài Voice AI
                    </Link>
                  </li>
                  <li>
                    <Link href="/sales" className="hover:text-[#0369a1] transition-colors">
                      Khách hàng 360
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#0369a1] transition-colors">
                      Báo cáo BI
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3 space-y-3">
                <p className="text-xs font-semibold text-[#0f172a]">Giải pháp</p>
                <ul className="space-y-2.5 text-[13px] text-slate-500">
                  <li>Bán hàng B2B &amp; SaaS</li>
                  <li>Chuỗi bán lẻ &amp; Thương mại</li>
                  <li>Triển khai hạ tầng nội bộ</li>
                </ul>
              </div>

              <div className="md:col-span-2 space-y-3">
                <p className="text-xs font-semibold text-[#0f172a]">Tài khoản</p>
                <ul className="space-y-2.5 text-[13px] text-slate-500">
                  <li>
                    <Link href="/login" className="hover:text-[#0369a1] transition-colors">
                      Đăng nhập
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:text-[#0369a1] transition-colors">
                      Liên hệ tư vấn
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>&copy; 2026 AI Sales Agent. Bảo lưu mọi quyền.</p>
              <div className="flex items-center gap-6">
                <span>Chính sách bảo mật</span>
                <span>Điều khoản sử dụng</span>
                <span>Tiêu chuẩn dữ liệu</span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
