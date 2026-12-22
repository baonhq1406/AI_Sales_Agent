'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        setError('Email hoặc mật khẩu không đúng');
        return;
      }

      const result = await response.json();
      router.replace(['admin','manager'].includes(result.user?.role) ? '/dashboard' : '/sales');
      router.refresh();
    } catch {
      setError('Không thể kết nối đến hệ thống');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-screen"><aside className="login-story"><a className="brand" href="/"><span className="brand-mark">✦</span> AI Sales Agent</a><div><span className="eyebrow">CUSTOMER 360</span><h2>Kết nối dữ liệu.<br/>Thấu hiểu khách hàng.</h2><p>Không gian làm việc thông minh dành cho đội ngũ kinh doanh.</p></div><small>AI Sales Agent · Sales Workspace</small></aside><div className="login-form-wrap">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-indigo-600">
            AI Sales Agent
          </h1>
          <p className="mt-2 text-slate-500">
            Đăng nhập vào Sales Workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email"
              autoComplete="username"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 ${loading ? "motion-busy" : ""}`}
            aria-busy={loading}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div></div>
    </main>
  );
}
