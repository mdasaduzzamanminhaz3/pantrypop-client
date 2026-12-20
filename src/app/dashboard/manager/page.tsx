import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  PackageCheck,
  AlertTriangle,
  PackageX,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  Plus,
} from 'lucide-react';
import { getManagerOverview, getSession } from '@/lib/services';
import { OverviewChart } from '@/components/dashboard/OverviewChart';

export default async function ManagerDashboardPage() {
  const cookieHeader = (await cookies()).toString();
  const user = cookieHeader ? await getSession(cookieHeader) : null;
  const role = (user?.role || '').toLowerCase();

  if (!user) redirect('/login?redirect=/dashboard/manager');
  if (role !== 'store_manager' && role !== 'manager' && role !== 'admin') {
    redirect('/dashboard/customer');
  }

  const overview = await getManagerOverview(cookieHeader);

  const stats = [
    { label: 'Total Products', value: String(overview?.totalProducts ?? 0), icon: Package },
    { label: 'Available Products', value: String(overview?.availableProducts ?? 0), icon: PackageCheck },
    { label: 'Low Stock Products', value: String(overview?.lowStockProducts ?? 0), icon: AlertTriangle },
    { label: 'Out of Stock', value: String(overview?.outOfStockProducts ?? 0), icon: PackageX },
    { label: 'Total Orders', value: String(overview?.totalOrders ?? 0), icon: ShoppingBag },
    { label: 'Pending Orders', value: String(overview?.pendingOrders ?? 0), icon: Clock },
    { label: 'Completed Orders', value: String(overview?.completedOrders ?? 0), icon: CheckCircle2 },
    { label: 'Total Sales', value: `৳${overview?.totalSales ?? 0}`, icon: Banknote },
  ];

  const chartData = [
    { name: 'Products', value: overview?.totalProducts ?? 0 },
    { label: 'Orders', name: 'Orders', value: overview?.totalOrders ?? 0 },
    { name: 'Pending', value: overview?.pendingOrders ?? 0 },
    { name: 'Completed', value: overview?.completedOrders ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Store Manager Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live inventory, stock alerts, incoming orders, and sales.
          </p>
        </div>

        <Link
          href="/dashboard/manager/add-product"
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-xs ring-1 ring-green-200 transition hover:bg-green-50"
        >
          <Plus className="h-4 w-4" />
          Add Product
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
        title="Store Activity Summary"
        subtitle="Live counts from your store overview endpoint."
        data={chartData}
      />
    </div>
  );
}
