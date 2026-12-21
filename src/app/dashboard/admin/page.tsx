import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  ArrowUpRight,
  AlertCircle,
  Receipt,
  UserCircle,
} from 'lucide-react';
import { getAdminOverview, getSession } from '@/lib/services';
import { OverviewChart } from '@/components/dashboard/OverviewChart';

export default async function AdminDashboardPage() {
  const cookieHeader = (await cookies()).toString();
  const user = cookieHeader ? await getSession(cookieHeader) : null;
  const role = (user?.role || '').toLowerCase();

  if (!user) redirect('/login?redirect=/dashboard/admin');
  if (role !== 'admin') redirect('/dashboard');

  const overview = await getAdminOverview(cookieHeader);

  const stats = [
    {
      label: 'Total Customers',
      value: (overview?.totalCustomers ?? 0).toLocaleString(),
      icon: Users,
    },
    {
      label: 'Total Store Managers',
      value: (overview?.totalStoreManagers ?? 0).toLocaleString(),
      icon: UserCheck,
    },
    {
      label: 'Total Stores',
      value: (overview?.totalStores ?? 0).toLocaleString(),
      icon: Store,
    },
    {
      label: 'Total Products',
      value: (overview?.totalProducts ?? 0).toLocaleString(),
      icon: Package,
    },
    {
      label: 'Total Orders',
      value: (overview?.totalOrders ?? 0).toLocaleString(),
      icon: ShoppingBag,
    },
    {
      label: 'Pending Orders',
      value: (overview?.pendingOrders ?? 0).toLocaleString(),
      icon: Clock,
    },
    {
      label: 'Delivered Orders',
      value: (overview?.deliveredOrders ?? 0).toLocaleString(),
      icon: CheckCircle2,
    },
    {
      label: 'Total Revenue',
      value: `৳${(overview?.totalRevenue ?? 0).toLocaleString()}`,
      icon: Banknote,
    },
  ];

  const chartData = [
    { name: 'Customers', value: overview?.totalCustomers ?? 0 },
    { name: 'Managers', value: overview?.totalStoreManagers ?? 0 },
    { name: 'Stores', value: overview?.totalStores ?? 0 },
    { name: 'Products', value: overview?.totalProducts ?? 0 },
    { name: 'Orders', value: overview?.totalOrders ?? 0 },
    { name: 'Pending', value: overview?.pendingOrders ?? 0 },
    { name: 'Delivered', value: overview?.deliveredOrders ?? 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live platform statistics from MongoDB aggregations.
          </p>
        </div>

        <Link
          href="/dashboard/admin/transactions"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-xs ring-1 ring-green-200 transition hover:bg-green-50"
        >
          View Transactions
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Meaningful API Error Banner */}
      {!overview && (
        <div className="flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3.5 text-sm text-red-700 ring-1 ring-red-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Failed to load admin overview</p>
            <p className="mt-0.5 text-xs text-red-600">
              Please verify your backend server is running and refresh the page.
            </p>
          </div>
        </div>
      )}

      {/* 8 Dynamic Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
                {value}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Icon className="h-5 w-5" />
            </span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <OverviewChart
        title="Platform Summary"
        subtitle="Live counts from successful payments, users, stores, products, and orders."
        data={chartData}
      />

    </div>
  );
}
