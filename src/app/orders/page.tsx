'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, MapPin, CreditCard, XCircle, ShoppingBag } from 'lucide-react';
import { Order, OrderApi, OrderStatus } from '@/lib/order-api';
import { useApp } from '@/context/AppContext';

type OrderWithLegacyStatus = Order & { orderStatus?: string };

const STATUS_META: Record<
  OrderStatus,
  { badge: string; dot: string; label: string }
> = {
  pending: {
    badge: 'bg-amber-100 text-amber-800 border border-amber-200',
    dot: 'bg-amber-500',
    label: 'Pending',
  },
  confirmed: {
    badge: 'bg-sky-100 text-sky-800 border border-sky-200',
    dot: 'bg-sky-500',
    label: 'Processing',
  },
  processing: {
    badge: 'bg-indigo-100 text-indigo-800 border border-indigo-200',
    dot: 'bg-indigo-500',
    label: 'Processing',
  },
  ready_for_delivery: {
    badge: 'bg-purple-100 text-purple-800 border border-purple-200',
    dot: 'bg-purple-500',
    label: 'Ready for Delivery',
  },
  out_for_delivery: {
    badge: 'bg-purple-100 text-purple-800 border border-purple-200',
    dot: 'bg-purple-500',
    label: 'Out for Delivery',
  },
  shipped: {
    badge: 'bg-purple-100 text-purple-800 border border-purple-200',
    dot: 'bg-purple-500',
    label: 'Out for Delivery',
  },
  delivered: {
    badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    dot: 'bg-emerald-600',
    label: 'Delivered',
  },
  cancelled: {
    badge: 'bg-rose-100 text-rose-800 border border-rose-200',
    dot: 'bg-rose-500',
    label: 'Cancelled',
  },
};

const DEFAULT_STATUS_META = {
  badge: 'bg-slate-100 text-slate-700 border border-slate-200',
  dot: 'bg-slate-500',
  label: 'Unknown',
};

const getOrderStatus = (order: OrderWithLegacyStatus): string =>
  (order.status || order.orderStatus || '').trim().toLowerCase();

const canCancelOrder = (order: OrderWithLegacyStatus): boolean => {
  const status = getOrderStatus(order);
  // Store manager confirm korar age porjonto cancel allow korte chaile:
  return status === 'pending';
  // Confirmed-e o allow korte chaile: return status === 'pending' || status === 'confirmed';
};

export default function OrdersPage() {
  const { user, authLoading } = useApp();
  const [orders, setOrders] = useState<OrderWithLegacyStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await OrderApi.getMyOrders();
      setOrders(Array.isArray(res?.data) ? res.data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      void loadOrders();
    } else {
      setLoading(false);
    }
  }, [authLoading, user, loadOrders]);

  const handleCancel = async (orderId: string) => {
    try {
      setBusyId(orderId);
      setError('');
      setToast('');
      const res = await OrderApi.cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? (res?.data ?? { ...order, status: 'cancelled' })
            : order
        )
      );
      setToast(res?.message || 'Order cancelled successfully.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not cancel order');
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <div className="h-36 animate-pulse rounded-3xl bg-green-50/70" />
        <div className="h-36 animate-pulse rounded-3xl bg-green-50/70" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">Login required</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in to view your order history.
          </p>
          <Link
            href="/login?redirect=/orders"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <div className="rounded-3xl border border-dashed border-green-200 bg-green-50/40 p-6 sm:p-8">
          <ShoppingBag className="mx-auto h-10 w-10 text-green-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">No orders yet</h1>
          <p className="mt-1 text-sm text-slate-500">
            When you place an order, it will appear here.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500">
            Track your grocery orders and manage cancellations.
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-green-700 hover:underline"
        >
          Shop more
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {toast && (
        <div className="mb-4 rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700">
          {toast}
        </div>
      )}

      <div className="space-y-5">
        {orders.map((order) => {
          const normalizedStatus = getOrderStatus(order);
          const meta =
            STATUS_META[normalizedStatus as OrderStatus] ?? {
              ...DEFAULT_STATUS_META,
              label: normalizedStatus || 'Unknown',
            };
          const canCancel = canCancelOrder(order);

          return (
            <div
              key={order._id}
              className="rounded-3xl border border-green-100 bg-white p-5 shadow-xs sm:p-6"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Package className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Order #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${meta.badge}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={busyId === order._id}
                      onClick={() => handleCancel(order._id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50/70 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {busyId === order._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="mt-4 space-y-2.5">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order._id}-item-${idx}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-10 w-10 rounded-xl bg-green-50 object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.quantity} × ৳{item.unitPrice}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-slate-800">
                      ৳{item.lineTotal}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-green-600" />
                    {order.deliveryAddress?.address}, {order.deliveryAddress?.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5 uppercase">
                    <CreditCard className="h-3.5 w-3.5 text-green-600" />
                    {order.paymentMethod}
                    {order.paymentStatus ? ` • ${order.paymentStatus}` : ''}
                  </span>
                </div>

                <div className="text-right text-sm">
                  <span className="text-slate-500">Total: </span>
                  <span className="font-bold text-green-700">৳{order.totalAmount}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}