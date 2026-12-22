'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  UserCircle,
  ChevronDown,
} from 'lucide-react';
import { AuthUser } from '@/lib/types';
import { CartBadgeLink } from './CartBadgeLink';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NavbarProps {
  user: AuthUser | null;
  cartCount?: number;
  onLogoutSuccess?: () => void;
}

const AUTH_BASE =
  '/api/auth';


function getDashboardPath(role?: AuthUser['role']) {
  const r = (role || '').toLowerCase();
  if (r === 'admin') return '/dashboard/admin';
  if (r === 'store_manager' || r === 'manager') return '/dashboard/manager';
  return '/dashboard/customer';
}

function getProfilePath(role?: AuthUser['role']) {
  return `${getDashboardPath(role)}/profile`;
}

export function Navbar({ user, cartCount = 0, onLogoutSuccess }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const role = (user?.role || '').toLowerCase();
  const isCustomer = !user || role === 'customer';
  const displayRole = role ? role.replaceAll('_', ' ') : 'customer';
const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [user?.image]);
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    ...(isCustomer ? [{ href: '/orders', label: 'Orders' }] : []),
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

  const userInitial = (user?.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="sticky top-3 z-40 px-4 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-6xl rounded-full border border-green-100 bg-white/95 px-4 py-2.5 shadow-[0_8px_30px_rgba(22,163,74,0.08)] backdrop-blur sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <img
              src={'/logo1.png'}
              alt="Pantrypop logo"
              className="h-12 w-12 object-cover "
            />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              PANTRY<span className="text-green-600">POP</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full bg-green-50/80 p-1 md:flex">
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
          <div className="hidden items-center gap-2.5 md:flex">
            {isCustomer && <CartBadgeLink count={cartCount} />}

            {user ? (
              <DropdownMenu>
  <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-full border border-green-100 bg-green-50/50 py-1 pl-1 pr-3 text-left transition hover:border-green-200 hover:bg-green-50 focus:outline-none">
 {user.image && !imgError ? (
  <img
    src={user.image}
    alt={user.name || 'User'}
    onError={() => setImgError(true)}
    className="h-8 w-8 rounded-full object-cover ring-1 ring-green-200"
  />
) : (
  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
    {userInitial}
  </span>
)}

    <span className="max-w-[110px] truncate text-sm font-semibold text-slate-800">
      {user.name || 'Account'}
    </span>
    <ChevronDown className="h-4 w-4 text-slate-500" />
  </DropdownMenuTrigger>

  <DropdownMenuContent
    align="end"
    sideOffset={10}
    className="w-60 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-lg"
  >
    <div className="px-3 py-2">
      <div className="flex flex-col space-y-1">
        <p className="truncate text-sm font-semibold text-slate-900">
          {user.name || 'User'}
        </p>
        <p className="truncate text-xs text-slate-500">{user.email}</p>
        <span className="mt-1 inline-flex w-fit rounded-full bg-green-50 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-green-700 ring-1 ring-green-200/70">
          {displayRole}
        </span>
      </div>
    </div>

    <DropdownMenuSeparator className="my-1 bg-slate-100" />

    <DropdownMenuItem
      onClick={() => router.push(getDashboardPath(user.role))}
      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700"
    >
      <LayoutDashboard className="h-4 w-4 text-green-600" />
      Dashboard
    </DropdownMenuItem>

    <DropdownMenuItem
      onClick={() => router.push(getProfilePath(user.role))}
      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700"
    >
      <UserCircle className="h-4 w-4 text-slate-500" />
      Profile
    </DropdownMenuItem>

    <DropdownMenuSeparator className="my-1 bg-slate-100" />

    <DropdownMenuItem
      disabled={loggingOut}
      onClick={() => void handleLogout()}
      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 focus:bg-rose-50 focus:text-rose-700"
    >
      <LogOut className="h-4 w-4" />
      {loggingOut ? 'Logging out...' : 'Logout'}
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>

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

          {/* Mobile Cart + Menu Button */}
          <div className="flex items-center gap-1.5 md:hidden">
            {isCustomer && <CartBadgeLink count={cartCount} />}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-full p-2 text-slate-700 transition hover:bg-green-50 hover:text-green-700"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-green-100 bg-white p-4 shadow-lg md:hidden">
          {user && (
            <div className="mb-3 flex items-center gap-3 rounded-2xl bg-green-50/60 p-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || 'User'}
                  className="h-10 w-10 rounded-full object-cover ring-1 ring-green-200"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white">
                  {userInitial}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {user.name || 'User'}
                </p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
          )}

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
            {user ? (
              <>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? '...' : 'Logout'}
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
