import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { getCustomerOverview, getSession } from '@/lib/services';

export default async function CustomerDashboardPage() {
  const cookieHeader = (await cookies()).toString();
  const user = cookieHeader ? await getSession(cookieHeader) : null;
  if (!user) redirect('/login?redirect=/dashboard/customer');

  const overview = await getCustomerOverview(cookieHeader);

  const stats = [
    {
      label: 'Total Orders',
      value: String(overview?.totalOrders ?? 0),
      icon: ShoppingBag,
    },
    {
      label: 'Pending Orders',
      value: String(overview?.pendingOrders ?? 0),
      icon: Clock,
    },
    {
      label: 'Completed Orders',
      value: String(overview?.completedOrders ?? 0),
      icon: CheckCircle2,
    },
    {
      label: 'Cancelled Orders',
      value: String(overview?.cancelledOrders ?? 0),
      icon: XCircle,
    },
  ];

  const recentOrders = overview?.recentOrders ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Customer Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Total Spent: <strong className="text-slate-900">৳{overview?.totalSpent ?? 0}</strong>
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

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/80 py-14 text-center">
            <ShoppingBag className="mb-2 h-7 w-7 text-green-600" />
            <p className="text-sm font-semibold text-slate-800">
              No orders placed yet
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs font-medium text-slate-500">
                <tr>
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Order Status</th>
                  <th className="pb-3 pr-4">Payment</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="text-slate-700">
                    <td className="py-3.5 pr-4 font-medium text-slate-900">
                      #{String(order._id).slice(-6).toUpperCase()}
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold capitalize text-green-700">
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-medium capitalize text-slate-600">
                      {order.paymentStatus}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900">
                      ৳{order.totalAmount}
                    </td>
                    <td className="py-3.5 text-xs text-slate-500">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
