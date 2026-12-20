import Link from 'next/link';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';

export default function CustomerDashboardPage() {
  const stats = [
    { label: 'Total Orders', value: '0', icon: ShoppingBag },
    { label: 'Pending Orders', value: '0', icon: Clock },
    { label: 'Completed Orders', value: '0', icon: CheckCircle2 },
    { label: 'Cancelled Orders', value: '0', icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Customer Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your active grocery deliveries and view recent orders.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-xs ring-1 ring-green-200 transition hover:bg-green-50"
        >
          Shop Groceries
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats Grid */}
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

      {/* Recent Orders */}
      <div className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Orders
          </h2>
          <Link
            href="/dashboard/customer/orders"
            className="text-xs font-semibold text-green-700 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/80 py-14 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-600 shadow-xs ring-1 ring-slate-100">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-slate-800">
            No orders placed yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Your recent orders and delivery statuses will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}
