import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AI Sales Agent — Nền tảng Tổng đài Voice AI & Tự động hóa Bán hàng',
  description:
    'Tự động hóa cuộc gọi tư vấn hai chiều, quản trị khách hàng 360, phê duyệt báo giá và phân tích hiệu suất kinh doanh trên một nền tảng duy nhất.',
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
    <html lang="vi" className={`${inter.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="flex min-h-screen flex-col bg-[#f6f9fc] text-[#0a2540] antialiased selection:bg-[#0052cc] selection:text-white">
        <Navbar />
        <div className="flex-1">{children}</div>

        <footer className="mt-auto w-full border-t border-slate-200 bg-white text-slate-600">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-12">
              <div className="col-span-2 md:col-span-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0052cc] text-white">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h3l2.5-6 4 12 2.5-6H20" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold tracking-tight text-[#0a2540]">
                    AI Sales Agent
                  </span>
                </div>
                <p className="max-w-xs text-[13px] leading-relaxed text-slate-500">
                  Nền tảng tổng đài Voice AI và tự động hóa quy trình bán hàng dành cho doanh nghiệp hiện đại.
                </p>
                <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <span>Tất cả dịch vụ hoạt động bình thường</span>
                </div>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <p className="text-xs font-semibold text-[#0a2540]">Sản phẩm</p>
                <ul className="space-y-2 text-[13px] text-slate-500">
                  <li>
                    <Link href="/sales" className="hover:text-[#0052cc] transition-colors">
                      Tổng đài Voice AI
                    </Link>
                  </li>
                  <li>
                    <Link href="/sales" className="hover:text-[#0052cc] transition-colors">
                      Quản trị Khách hàng 360
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-[#0052cc] transition-colors">
                      Báo cáo &amp; Phân tích BI
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <p className="text-xs font-semibold text-[#0a2540]">Giải pháp</p>
                <ul className="space-y-2 text-[13px] text-slate-500">
                  <li>Bán hàng B2B &amp; SaaS</li>
                  <li>Bán lẻ &amp; Thương mại điện tử</li>
                  <li>Triển khai hạ tầng riêng (On-Premise)</li>
                </ul>
              </div>

              <div className="md:col-span-2 space-y-2.5">
                <p className="text-xs font-semibold text-[#0a2540]">Bắt đầu</p>
                <ul className="space-y-2 text-[13px] text-slate-500">
                  <li>
                    <Link href="/login" className="hover:text-[#0052cc] transition-colors">
                      Đăng nhập
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:text-[#0052cc] transition-colors">
                      Liên hệ tư vấn
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>&copy; 2026 AI Sales Agent. Bảo lưu mọi quyền.</p>
              <div className="flex items-center gap-5">
                <span>Bảo mật dữ liệu</span>
                <span>Điều khoản dịch vụ</span>
                <span>Trạng thái hệ thống</span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
