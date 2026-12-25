'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export interface AuthUser {
  id?: string;
  displayName?: string;
  email?: string;
  role?: string;
}

export interface NavbarProps {
  currentUser?: AuthUser | null;
  activePath?: string;
}

let cachedUser: AuthUser | null = null;
let cachedAuth: boolean | null = null;

export default function Navbar({ currentUser: initialUser }: NavbarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (initialUser) {
      cachedAuth = true;
      cachedUser = initialUser;
      return true;
    }
    if (cachedAuth !== null) return cachedAuth;
    if (typeof document !== 'undefined') {
      const hasCookie = document.cookie.includes('sale_logged_in=1');
      if (hasCookie) cachedAuth = true;
      return hasCookie;
    }
    return false;
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    if (initialUser) return initialUser;
    if (cachedUser) return cachedUser;
    return null;
  });

  async function checkAuthSession() {
    try {
      const hasCookie =
        typeof document !== 'undefined' && document.cookie.includes('sale_logged_in=1');
      if (hasCookie) {
        cachedAuth = true;
        setIsAuthenticated(true);
      }

      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.authenticated) {
          cachedAuth = true;
          cachedUser = json.user;
          setIsAuthenticated(true);
          setCurrentUser(json.user);
          return;
        }
      }

      if (!hasCookie && !initialUser) {
        cachedAuth = false;
        cachedUser = null;
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
    } catch {
      const hasCookie =
        typeof document !== 'undefined' && document.cookie.includes('sale_logged_in=1');
      cachedAuth = hasCookie || !!initialUser;
      setIsAuthenticated(cachedAuth);
    }
  }

  useEffect(() => {
    if (!initialUser) {
      checkAuthSession();
    } else {
      setIsAuthenticated(true);
      setCurrentUser(initialUser);
    }

    const handleAuthChange = (e: Event) => {
      const customEvent = e as CustomEvent<AuthUser>;
      if (customEvent.detail) {
        setIsAuthenticated(true);
        setCurrentUser(customEvent.detail);
      } else {
        checkAuthSession();
      }
    };

    window.addEventListener('sale-auth-changed', handleAuthChange);
    return () => {
      window.removeEventListener('sale-auth-changed', handleAuthChange);
    };
  }, [pathname, initialUser]);

  async function handleLogout() {
    setLoggingOut(true);
    cachedAuth = false;
    cachedUser = null;
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setIsAuthenticated(false);
      setCurrentUser(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('sale-auth-changed'));
      }
      router.replace('/login');
      router.refresh();
    } catch {
      setIsAuthenticated(false);
      setCurrentUser(null);
      router.replace('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  const navLinks = [
    { href: '/', label: 'Tổng quan' },
    { href: '/sales', label: 'Sales Workspace' },
    { href: '/dashboard', label: 'Báo cáo BI' },
    { href: '/contact', label: 'Tiếp nhận Lead' },
  ];

  const isAuthPage = pathname === '/login';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between border-x border-slate-200/80 px-6 sm:px-10">
        {/* Brand */}
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2.5 focus:outline-none">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0369a1] text-white">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h3l2.5-6 4 12 2.5-6H20" />
              </svg>
            </div>
            <span className="text-[15px] font-bold tracking-tight text-[#0f172a]">
              AI Sales Agent
            </span>
          </Link>

          {/* Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Điều hướng chính">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#f0f9ff] text-[#0369a1]'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#0f172a]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          {isAuthPage ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Về trang chủ
            </Link>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                href="/sales"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs hover:bg-slate-100 transition-colors"
                title="Mở Sales Workspace"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span className="font-semibold text-[#0f172a]">
                  {currentUser?.displayName || 'Quản trị viên'}
                </span>
                <span className="rounded bg-[#f0f9ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                  {currentUser?.role || 'admin'}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0f172a] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loggingOut ? 'Đang thoát...' : 'Đăng xuất'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/contact"
                className="hidden lg:inline-flex items-center rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 hover:text-[#0f172a] transition-colors"
              >
                Liên hệ
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center rounded-lg bg-[#0369a1] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#075985] transition-colors"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
            aria-label="Mở menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 border-t border-zinc-100 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-2 text-xs border border-zinc-200">
                  <span className="font-medium text-zinc-900">
                    {currentUser?.displayName || 'Quản trị viên'}
                  </span>
                  <span className="text-[11px] text-zinc-500">{currentUser?.role || 'admin'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full rounded-md bg-[#0052cc] px-3 py-2 text-center text-xs font-medium text-white hover:bg-[#0747a6]"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
