'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { ManagerOrdersSkeleton } from '@/components/dashboard/ManagerOrdersSkeleton';

interface OrderItem {
  name: string;
  quantity: number;
  lineTotal: number;
}

interface Order {
  _id: string;
  transactionId?: string;
  createdAt?: string;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod?: string;
  orderStatus: string;
  items?: OrderItem[];
  deliveryAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
  };
  userId?: { name?: string; email?: string } | string;
}

interface OrdersResponse {
  data?: Order[] | { orders?: Order[] };
  orders?: Order[];
}

const STATUS_OPTIONS = [
  'pending',
  'processing',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;

const STATUS_LABELS: Record<(typeof STATUS_OPTIONS)[number], string> = {
  pending: 'Pending',
  processing: 'Processing',
  ready_for_delivery: 'Ready for Delivery',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function ManagerOrdersPage() {
  const { user, authLoading } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const extractOrders = (res: OrdersResponse): Order[] => {
    if (Array.isArray(res?.data)) return res.data;
    if (res?.data && 'orders' in res.data && Array.isArray(res.data.orders)) {
      return res.data.orders;
    }
    if (Array.isArray(res?.orders)) return res.orders;
    return [];
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<OrdersResponse>('/orders');
      setOrders(extractOrders(res));
    } catch (err: any) {
      setError(err?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchOrders();
    }
  }, [authLoading, user]);

const handleStatusChange = async (orderId: string, newStatus: string) => {
  setUpdatingId(orderId);
  setError('');
  setMessage('');

  try {
    if (newStatus === 'cancelled') {
      await apiRequest(`/orders/${orderId}/cancel`, { method: 'PATCH' });
    } else {
      const payload: { orderStatus: string; paymentStatus?: 'paid' } = {
        orderStatus: newStatus,
      };
      if (newStatus === 'delivered') {
        payload.paymentStatus = 'paid';
      }

      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }

    setMessage('Order status updated.');
    await fetchOrders();
  } catch (err: any) {
    setError(err?.message || 'Failed to update order status');
  } finally {
    setUpdatingId(null);
  }
};

   if (authLoading || loading) {
    return <ManagerOrdersSkeleton />;
  }


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
        <p className="text-sm text-slate-500">
          View incoming orders and update delivery statuses ({orders.length})
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-green-100 bg-white p-12 text-center shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">No orders yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Incoming customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-green-100 bg-white shadow-xs">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-green-100 bg-green-50/50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const customerName =
                  order.deliveryAddress?.fullName ||
                  (typeof order.userId === 'object' ? order.userId?.name : '') ||
                  'Customer';

                return (
                  <tr key={order._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {order._id.slice(-8)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.items?.length || 0} item(s)
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">{customerName}</p>
                      <p className="text-xs text-slate-500">
                        {order.deliveryAddress?.phone || ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      ৳{order.totalAmount}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : order.paymentStatus === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        disabled={updatingId === order._id}
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleStatusChange(order._id, e.target.value)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-green-500 disabled:opacity-60"
                      >
                       {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}