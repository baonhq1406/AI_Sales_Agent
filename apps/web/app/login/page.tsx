'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function performLogin(targetEmail: string, targetPassword: string) {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail.trim(), password: targetPassword }),
      });

      const resJson = await response.json();
      if (!response.ok) {
        setError(resJson.error || 'Email hoặc mật khẩu không chính xác.');
        return;
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sale-auth-changed', { detail: resJson.user }));
      }

      router.replace('/sales');
      router.refresh();
    } catch {
      setError('Không thể kết nối đến máy chủ xác thực.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await performLogin(email, password);
  }

  async function quickLoginAs(type: 'sale' | 'admin') {
    const targetEmail =
      type === 'sale' ? 'demo@ai-sales-agent.local' : 'baonhq.24it@vku.udn.vn';
    const targetPassword = 'DemoSales123!';
    setEmail(targetEmail);
    setPassword(targetPassword);
    await performLogin(targetEmail, targetPassword);
  }

  return (
    <main className="bg-[#f8fafc]">
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1240px] items-center justify-center border-x border-slate-200/80 bg-white px-6 py-12">
        <div className="w-full max-w-[420px] space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#0369a1] text-white">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h3l2.5-6 4 12 2.5-6H20" />
              </svg>
            </div>
            <h1 className="pt-1 text-2xl font-bold tracking-tight text-[#020617]">
              Đăng nhập tài khoản
            </h1>
            <p className="text-sm text-slate-500">
              Truy cập không gian làm việc và tổng đài Voice AI
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-elevated space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#0f172a]">
                  Email công việc
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  autoComplete="username"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-[#020617] placeholder:text-slate-400 outline-none focus:border-[#0369a1] focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#0f172a]">
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-14 text-sm text-[#020617] placeholder:text-slate-400 outline-none focus:border-[#0369a1] focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:text-[#0f172a] cursor-pointer"
                  >
                    {showPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-10 w-full rounded-lg bg-[#0369a1] text-sm font-semibold text-white hover:bg-[#075985] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Đang xác thực...' : 'Tiếp tục'}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-2.5 text-slate-400">Đăng nhập nhanh bản dùng thử</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickLoginAs('admin')}
                disabled={loading}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left hover:border-[#0369a1]/40 hover:bg-[#f0f9ff]/60 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#0f172a]">Quản trị viên</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Toàn quyền &amp; duyệt giá</p>
              </button>

              <button
                type="button"
                onClick={() => quickLoginAs('sale')}
                disabled={loading}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left hover:border-[#0369a1]/40 hover:bg-[#f0f9ff]/60 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#0f172a]">Nhân viên Sale</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Gọi thoại &amp; chăm sóc</p>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <Link href="/" className="hover:text-[#0369a1] transition-colors">
              &larr; Về trang chủ
            </Link>
            <Link href="/contact" className="hover:text-[#0369a1] transition-colors">
              Cần hỗ trợ tư vấn?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
