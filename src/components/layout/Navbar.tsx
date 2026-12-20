'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { AuthUser } from '@/lib/types';
import { CartBadgeLink } from './CartBadgeLink';

interface NavbarProps {
  user: AuthUser | null;
  cartCount?: number;
  onLogoutSuccess?: () => void;
}

const AUTH_BASE =
  process.env.NEXT_PUBLIC_AUTH_BASE_URL || 'http://localhost:8000/api/auth';

const TEMP_LOGO_URL =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&q=80';

function getDashboardPath(role?: AuthUser['role']) {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'store_manager') return '/dashboard/manager';
  return '/dashboard/customer';
}

export function Navbar({ user, cartCount = 0, onLogoutSuccess }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/orders', label: 'Orders' },
  ];

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await fetch(`${AUTH_BASE}/sign-out`, {
        method: 'POST',
        credentials: 'include',
      });
      onLogoutSuccess?.();
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="sticky top-3 z-40 px-4 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-6xl rounded-full border border-green-100 bg-white/95 px-4 py-2.5 shadow-[0_8px_30px_rgba(22,163,74,0.08)] backdrop-blur sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src={TEMP_LOGO_URL}
              alt="Pantrypop logo"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-green-100"
            />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Pantry<span className="text-green-600">pop</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-green-50/80 p-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white text-green-700 shadow-sm'
                      : 'text-slate-600 hover:text-green-700'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <CartBadgeLink count={cartCount} />

            {user ? (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-green-200 hover:text-green-700 disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? '...' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-green-50 hover:text-green-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-700"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden rounded-full p-2 text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-green-100 bg-white p-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-green-50 text-green-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <CartBadgeLink count={cartCount} />
            {user ? (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
