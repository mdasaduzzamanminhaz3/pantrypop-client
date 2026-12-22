'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  MapPin,
  CreditCard,
  XCircle,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { Order, OrderApi, OrderStatus } from '@/lib/order-api';
import { useApp } from '@/context/AppContext';
import { CustomerOrdersSkeleton } from '@/components/dashboard/CustomerOrdersSkeleton';

type OrderWithLegacyStatus = Order & { orderStatus?: string };

const STATUS_META: Record<
  OrderStatus,
  { badge: string; dot: string; label: string }
> = {
  pending: {
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
    dot: 'bg-amber-500',
    label: 'Pending',
  },
  confirmed: {
    badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
    dot: 'bg-sky-500',
    label: 'Processing',
  },
  processing: {
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
    dot: 'bg-indigo-500',
    label: 'Processing',
  },
  ready_for_delivery: {
    badge: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200/70',
    dot: 'bg-purple-500',
    label: 'Ready for Delivery',
  },
  out_for_delivery: {
    badge: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200/70',
    dot: 'bg-purple-500',
    label: 'Out for Delivery',
  },
  shipped: {
    badge: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200/70',
    dot: 'bg-purple-500',
    label: 'Out for Delivery',
  },
  delivered: {
    badge: 'bg-green-50 text-green-700 ring-1 ring-green-200/70',
    dot: 'bg-green-600',
    label: 'Delivered',
  },
  cancelled: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
    dot: 'bg-rose-500',
    label: 'Cancelled',
  },
};

const DEFAULT_STATUS_META = {
  badge: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200/70',
  dot: 'bg-slate-500',
  label: 'Unknown',
};

const getOrderStatus = (order: OrderWithLegacyStatus): string =>
  (order.status || order.orderStatus || '').trim().toLowerCase();

const canCancelOrder = (order: OrderWithLegacyStatus): boolean => {
  const status = getOrderStatus(order);
  return status === 'pending';
};

export default function CustomerOrdersPage() {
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
    return <CustomerOrdersSkeleton />;
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your grocery orders and manage cancellations.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200"
        >
          Shop more
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}
      {toast && (
        <div className="rounded-2xl bg-green-50 px-4 py-3 text-sm text-green-700 ring-1 ring-green-200/70">
          {toast}
        </div>
      )}

      {/* Empty State */}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            No orders yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            When you place an order, it will appear here.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-xs ring-1 ring-green-200 transition hover:bg-green-50"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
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
                className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:p-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-600">
                      <Package className="h-4.5 w-4.5" />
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

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </span>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={busyId === order._id}
                        onClick={() => handleCancel(order._id)}
                        className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 ring-1 ring-red-200/70 transition hover:bg-red-100 disabled:opacity-50"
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
                            className="h-10 w-10 rounded-xl bg-slate-50 object-cover ring-1 ring-slate-200/60"
                          />
                        )}
                        <div>
                          <p className="font-medium text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} × ৳{item.unitPrice}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-slate-900">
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
                      {order.deliveryAddress?.address},{' '}
                      {order.deliveryAddress?.city}
                    </span>
                    <span className="inline-flex items-center gap-1.5 uppercase">
                      <CreditCard className="h-3.5 w-3.5 text-green-600" />
                      {order.paymentMethod}
                      {order.paymentStatus ? ` • ${order.paymentStatus}` : ''}
                    </span>
                  </div>

                  <div className="text-right text-sm">
                    <span className="text-slate-500">Total: </span>
                    <span className="font-bold text-green-700">
                      ৳{order.totalAmount}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
