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
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[#f6f9fc] px-4 py-12">
      <div className="w-full max-w-[420px] space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-[#0052cc] text-xs font-semibold text-white">
            AS
          </div>
          <h1 className="pt-2 text-xl font-semibold tracking-tight text-[#0a2540]">
            Đăng nhập hệ thống
          </h1>
          <p className="text-sm text-slate-500">
            Truy cập Sales Workspace và tổng đài Voice AI
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium text-zinc-700">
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
                className="h-10 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-blue-600 focus:bg-white transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-zinc-700">
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                className="h-10 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-400 outline-none focus:border-blue-600 focus:bg-white transition-colors"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-10 w-full rounded-md bg-[#0052cc] text-sm font-medium text-white hover:bg-[#0747a6] transition-colors disabled:opacity-50"
            >
              {loading ? 'Đang xác thực...' : 'Tiếp tục'}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-zinc-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2.5 text-zinc-400">Tài khoản trải nghiệm nhanh</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => quickLoginAs('admin')}
              disabled={loading}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-left hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              <p className="text-xs font-medium text-zinc-950">Quản trị viên</p>
              <p className="truncate font-mono text-[11px] text-zinc-500">baonhq.24it@vku...</p>
            </button>

            <button
              type="button"
              onClick={() => quickLoginAs('sale')}
              disabled={loading}
              className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-left hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              <p className="text-xs font-medium text-zinc-950">Nhân viên Sale</p>
              <p className="truncate font-mono text-[11px] text-zinc-500">demo@ai-sales...</p>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
          <Link href="/" className="hover:text-zinc-950 transition-colors">
            Về trang chủ
          </Link>
          <Link href="/contact" className="hover:text-zinc-950 transition-colors">
            Gửi yêu cầu tư vấn
          </Link>
        </div>
      </div>
    </main>
  );
}
