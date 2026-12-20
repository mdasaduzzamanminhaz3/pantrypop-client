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
    { label: 'Total Customers', value: String(overview?.totalCustomers ?? 0), icon: Users },
    { label: 'Store Managers', value: String(overview?.totalStoreManagers ?? 0), icon: UserCheck },
    { label: 'Total Stores', value: String(overview?.totalStores ?? 0), icon: Store },
    { label: 'Total Products', value: String(overview?.totalProducts ?? 0), icon: Package },
    { label: 'Total Orders', value: String(overview?.totalOrders ?? 0), icon: ShoppingBag },
    { label: 'Pending Orders', value: String(overview?.pendingOrders ?? 0), icon: Clock },
    { label: 'Delivered Orders', value: String(overview?.deliveredOrders ?? 0), icon: CheckCircle2 },
    { label: 'Total Revenue', value: `৳${overview?.totalRevenue ?? 0}`, icon: Banknote },
  ];

  const chartData = [
    { name: 'Customers', value: overview?.totalCustomers ?? 0 },
    { name: 'Managers', value: overview?.totalStoreManagers ?? 0 },
    { name: 'Products', value: overview?.totalProducts ?? 0 },
    { name: 'Orders', value: overview?.totalOrders ?? 0 },
    { name: 'Delivered', value: overview?.deliveredOrders ?? 0 },
  ];

  return (
    <div className="space-y-6">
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
          Transactions
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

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

      <OverviewChart
        title="Platform Summary"
        subtitle="Live counts from admin overview endpoint."
        data={chartData}
      />
    </div>
  );
}
