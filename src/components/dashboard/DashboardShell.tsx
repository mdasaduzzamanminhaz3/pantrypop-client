'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  Package,
  PlusCircle,
  Users,
  Receipt,
  UserCircle,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  CreditCard,
  type LucideIcon,
} from 'lucide-react';
import { AuthUser } from '@/lib/types';
import { signOut } from '@/lib/services';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  customer: [
    { label: 'Overview', href: '/dashboard/customer', icon: LayoutDashboard },
    { label: 'My Cart', href: '/dashboard/customer/cart', icon: ShoppingCart },
    { label: 'Checkout', href: '/dashboard/customer/checkout', icon: CreditCard },
    { label: 'My Orders', href: '/dashboard/customer/orders', icon: ShoppingBag },
    { label: 'Profile', href: '/dashboard/customer/profile', icon: UserCircle },
  ],
  manager: [
    { label: 'Overview', href: '/dashboard/manager', icon: LayoutDashboard },
    { label: 'My Store', href: '/dashboard/manager/my-store', icon: Package },
    { label: 'Add Products', href: '/dashboard/manager/add-product', icon: PlusCircle },
    { label: 'Manage Orders', href: '/dashboard/manager/orders', icon: ShoppingBag },
    { label: 'Profile', href: '/dashboard/manager/profile', icon: UserCircle },
  ],
  admin: [
    { label: 'Overview', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Manage Store Managers', href: '/dashboard/admin/managers', icon: Users },
    { label: 'Manage Transactions', href: '/dashboard/admin/transactions', icon: Receipt },
    { label: 'Admin Profile', href: '/dashboard/admin/profile', icon: UserCircle },
  ],
};

interface DashboardShellProps {
  user: AuthUser;
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const rawRole = (user.role || 'customer').toLowerCase();
  const roleKey = rawRole === 'store_manager' ? 'manager' : rawRole;
  const displayRole = rawRole.replaceAll('_', ' ');
  const navItems = NAV_BY_ROLE[roleKey] || NAV_BY_ROLE.customer;
  const userInitial = (user.name || 'U').charAt(0).toUpperCase();

  const allowedPrefix =
    roleKey === 'admin'
      ? '/dashboard/admin'
      : roleKey === 'manager'
        ? '/dashboard/manager'
        : '/dashboard/customer';

  useEffect(() => {
    setImgError(false);
  }, [user.image]);

  useEffect(() => {
    if (pathname?.startsWith('/dashboard') && !pathname.startsWith(allowedPrefix)) {
      router.replace(allowedPrefix);
    }
  }, [pathname, allowedPrefix, router]);

  const handleLogout = async () => {
    try {
      await signOut();
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          {/* Logo & Brand */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src={'/logo1.png'}
              alt="Pantrypop logo"
              className="h-12 w-12 object-cover"
            />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              PANTRY<span className="text-green-600">POP</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href !== `/dashboard/${roleKey}` && pathname.startsWith(href));

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-green-50 text-green-700 ring-1 ring-green-200/70'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive ? 'text-green-600' : 'text-slate-400'
                  }`}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
          {user.image && !imgError ? (
            <img
              src={user.image}
              alt={user.name || 'User'}
              onError={() => setImgError(true)}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
              {userInitial}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name || 'User'}
            </p>
            <p className="truncate text-xs capitalize text-slate-500">
              {displayRole}
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4 text-slate-400" />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4 text-slate-400" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-slate-50/70">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200/70 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        {sidebarBody}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative h-full w-64 bg-white shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg bg-slate-100 p-2 text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm font-semibold capitalize text-slate-800 sm:text-base">
              {displayRole} Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="hidden rounded-full bg-white px-4 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200 sm:inline-flex"
            >
              Browse Shop
            </Link>
            <div className="flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-1 pr-3 ring-1 ring-slate-200/70">
              {user.image && !imgError ? (
                <img
                  src={user.image}
                  alt={user.name || 'User'}
                  onError={() => setImgError(true)}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                  {userInitial}
                </span>
              )}
              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-slate-800 sm:block">
                {user.name || 'User'}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
