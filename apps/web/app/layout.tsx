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
  title: 'AI Sales Agent — Nền tảng Tự động hóa Bán hàng & Tổng đài Voice AI',
  description:
    'Hệ thống quản trị khách hàng 360, tổng đài Voice AI hai chiều, tri thức pgvector RAG và điều phối quy trình bán hàng trên n8n.',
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
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0052cc] text-[11px] font-semibold text-white">
                    AS
                  </div>
                  <span className="text-sm font-semibold tracking-tight text-[#0a2540]">
                    AI Sales Agent
                  </span>
                </div>
                <p className="max-w-sm text-[13px] leading-relaxed text-slate-500">
                  Nền tảng tự động hóa quy trình bán hàng doanh nghiệp: tổng đài Voice AI hai chiều, kho tri thức pgvector và điều phối đa tác tử.
                </p>
                <div className="flex items-center gap-2 pt-1 text-xs text-slate-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  <span>Hệ thống đang hoạt động</span>
                </div>
              </div>

              <div className="md:col-span-4 space-y-2.5">
                <p className="text-xs font-semibold text-[#0a2540]">Phân hệ cốt lõi</p>
                <ul className="space-y-1.5 text-[13px] text-slate-500">
                  <li>Tổng đài Voice AI (WF-01 &amp; WF-02)</li>
                  <li>Điều phối đa tác tử &amp; Agentic AI (WF-03 &amp; WF-04)</li>
                  <li>Core API Gateway &amp; Hạ tầng Docker (WF-05 &amp; WF-06)</li>
                </ul>
              </div>

              <div className="md:col-span-3 space-y-2.5">
                <p className="text-xs font-semibold text-[#0a2540]">Điều hướng</p>
                <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[13px] text-slate-500">
                  <Link href="/" className="hover:text-[#0052cc] transition-colors">
                    Tổng quan
                  </Link>
                  <Link href="/sales" className="hover:text-[#0052cc] transition-colors">
                    Sales Workspace
                  </Link>
                  <Link href="/dashboard" className="hover:text-[#0052cc] transition-colors">
                    Báo cáo BI
                  </Link>
                  <Link href="/contact" className="hover:text-[#0052cc] transition-colors">
                    Tiếp nhận Lead
                  </Link>
                  <Link href="/login" className="hover:text-[#0052cc] transition-colors">
                    Đăng nhập
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>&copy; 2026 AI Sales Agent. Đại học CNTT &amp; TT Việt - Hàn (VKU).</p>
              <p className="font-mono text-[11px]">Next.js · NestJS · PostgreSQL pgvector · n8n</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
