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

        <footer className="mt-auto w-full border-t border-slate-200 bg-white text-slate-500">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 border-x border-slate-200/80 px-6 py-5 sm:flex-row sm:items-center sm:px-10">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0369a1] text-white">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h3l2.5-6 4 12 2.5-6H20" />
                  </svg>
                </div>
                <span className="text-xs font-bold tracking-tight text-[#0f172a]">
                  AI Sales Agent
                </span>
              </Link>
              <span className="text-xs text-slate-400">&copy; 2026</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Hệ thống trực tuyến
              </span>
            </div>

            <nav className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs" aria-label="Liên kết chân trang">
              <Link href="/" className="hover:text-[#0369a1] transition-colors">
                Tổng quan
              </Link>
              <Link href="/sales" className="hover:text-[#0369a1] transition-colors">
                Workspace
              </Link>
              <Link href="/dashboard" className="hover:text-[#0369a1] transition-colors">
                Phân tích
              </Link>
              <Link href="/contact" className="hover:text-[#0369a1] transition-colors">
                Liên hệ
              </Link>
              <span className="text-slate-300">|</span>
              <span className="text-slate-400">Bảo mật</span>
              <span className="text-slate-400">Điều khoản</span>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
