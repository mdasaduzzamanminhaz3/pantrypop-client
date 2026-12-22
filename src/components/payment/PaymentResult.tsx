'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, Ban, Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Variant = 'success' | 'fail' | 'cancel';

interface OrderSummary {
  _id: string;
  totalAmount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  orderStatus?: string;
  transactionId?: string;
}

const COPY: Record<
  Variant,
  { title: string; desc: string; icon: typeof CheckCircle2; iconClass: string }
> = {
  success: {
    title: 'Payment Successful',
    desc: 'Thank you! Your order has been placed successfully.',
    icon: CheckCircle2,
    iconClass: 'bg-green-50 text-green-600',
  },
  fail: {
    title: 'Payment Failed',
    desc: 'Your payment could not be completed. No money was charged for this attempt. You can retry from checkout or choose Cash on Delivery.',
    icon: XCircle,
    iconClass: 'bg-red-50 text-red-600',
  },
  cancel: {
    title: 'Payment Cancelled',
    desc: 'You cancelled the payment. Your order is saved as unpaid; you can complete payment later or place a new order with Cash on Delivery.',
    icon: Ban,
    iconClass: 'bg-amber-50 text-amber-600',
  },
};

function PaymentResultContent({ variant }: { variant: Variant }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const { title, desc, icon: Icon, iconClass } = COPY[variant];

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;
    // On the success callback the webhook/confirmation may land a moment
    // after the redirect, so re-check a few times before settling.
    const load = async (attempt: number) => {
      try {
        const res = await apiRequest<{ data?: OrderSummary | { order?: OrderSummary } }>(
          `/orders/${orderId}`
        );
        const data = res?.data as { order?: OrderSummary } | OrderSummary | undefined;
        const found =
          data && typeof data === 'object' && 'order' in data ? data.order : (data as OrderSummary);
        if (!cancelled && found) {
          setOrder(found);
          if (
            variant === 'success' &&
            found.paymentMethod !== 'cod' &&
            found.paymentStatus !== 'paid' &&
            attempt < 4
          ) {
            setTimeout(() => load(attempt + 1), 2500);
            return;
          }
        }
      } catch {
        // Order summary is best-effort; the result message still stands.
      }
      if (!cancelled) setLoading(false);
    };
    load(0);
    return () => {
      cancelled = true;
    };
  }, [orderId, variant]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-10">
      <div className="w-full rounded-3xl border border-green-100 bg-white p-8 text-center shadow-[0_8px_30px_rgba(22,163,74,0.08)]">
        <span className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${iconClass}`}>
          <Icon className="h-9 w-9" />
        </span>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>

        {orderId && (
          <div className="mt-6 space-y-1.5 rounded-2xl bg-green-50/60 px-4 py-4 text-left text-sm text-slate-700">
            <p>
              <span className="text-slate-500">Order ID:</span>{' '}
              <span className="font-mono font-semibold">{orderId}</span>
            </p>
            {loading && !order ? (
              <p className="flex items-center gap-2 text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Checking order status...
              </p>
            ) : order ? (
              <>
                {typeof order.totalAmount === 'number' && (
                  <p>
                    <span className="text-slate-500">Total:</span>{' '}
                    <span className="font-semibold">৳{order.totalAmount}</span>
                  </p>
                )}
                {order.paymentStatus && (
                  <p>
                    <span className="text-slate-500">Payment:</span>{' '}
                    <span className="font-semibold capitalize">{order.paymentStatus}</span>
                    {order.paymentMethod ? ` (${order.paymentMethod.toUpperCase()})` : ''}
                  </p>
                )}
                {order.orderStatus && (
                  <p>
                    <span className="text-slate-500">Order status:</span>{' '}
                    <span className="font-semibold capitalize">
                      {order.orderStatus.replaceAll('_', ' ')}
                    </span>
                  </p>
                )}
                {order.transactionId && (
                  <p>
                    <span className="text-slate-500">Transaction:</span>{' '}
                    <span className="font-mono text-xs">{order.transactionId}</span>
                  </p>
                )}
              </>
            ) : null}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/customer/orders"
            className="rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            View My Orders
          </Link>
          <Link
            href={variant === 'success' ? '/shop' : '/checkout'}
            className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {variant === 'success' ? 'Continue Shopping' : 'Back to Checkout'}
          </Link>
        </div>
      </div>
    </main>
  );
}

export function PaymentResult({ variant }: { variant: Variant }) {
  return (
    <Suspense fallback={null}>
      <PaymentResultContent variant={variant} />
    </Suspense>
  );
}
