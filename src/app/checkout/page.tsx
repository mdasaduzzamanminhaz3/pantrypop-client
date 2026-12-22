'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { toast } from 'sonner';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { StripeCheckoutBox } from '@/components/StripeCheckoutBox';
import { CheckoutSkeleton } from '@/components/checkout/CheckoutSkeleton';

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

interface OrderItem {
  product: string;
  name: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface DeliveryAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

interface OrderDetails {
  _id: string;
  transactionId?: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  items: OrderItem[];
  deliveryAddress: DeliveryAddress;
}

interface CheckoutResponse {
  data?:
    | OrderDetails
    | {
        _id?: string;
        id?: string;
        order?: OrderDetails;
        orderId?: string;
      };
  order?: OrderDetails;
  orderId?: string;
  _id?: string;
  id?: string;
}

interface OrderByIdResponse {
  data?: OrderDetails | { order?: OrderDetails };
  order?: OrderDetails;
}

interface IntentResponse {
  clientSecret?: string;
  paymentIntentId?: string;
  data?: {
    clientSecret?: string;
    paymentIntentId?: string;
    data?: {
      clientSecret?: string;
      paymentIntentId?: string;
    };
  };
}

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (err && typeof err === 'object') {
    const anyErr = err as {
      message?: string;
      response?: { data?: { message?: string } };
      data?: { message?: string };
    };
    return (
      anyErr.response?.data?.message ||
      anyErr.data?.message ||
      anyErr.message ||
      fallback
    );
  }
  return fallback;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, refreshCart } = useApp();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [submitting, setSubmitting] = useState(false);

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  const role = (user?.role || '').toLowerCase();
  const isCustomer = role === 'customer';

  useEffect(() => {
    if (user?.name && !fullName) {
      setFullName(user.name);
    }
  }, [user?.name, fullName]);

  const stripePromise = useMemo(
    () => (stripeKey ? loadStripe(stripeKey) : null),
    []
  );

  if (authLoading) {
    return <CheckoutSkeleton />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Please login to checkout
          </h1>
          <Link
            href="/login?redirect=/checkout"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (!isCustomer) {
    const dashboardHref =
      role === 'admin' ? '/dashboard/admin' : '/dashboard/manager';

    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Customer account required
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Store managers and admins cannot place customer orders.
          </p>
          <button
            type="button"
            onClick={() => router.replace(dashboardHref)}
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const extractOrderObject = (res: CheckoutResponse): OrderDetails | null => {
    const candidate =
      res?.order ||
      (res?.data && 'order' in res.data ? res.data.order : null) ||
      res?.data;

    if (
      candidate &&
      typeof candidate === 'object' &&
      '_id' in candidate &&
      Array.isArray((candidate as OrderDetails).items)
    ) {
      return candidate as OrderDetails;
    }
    return null;
  };

  const extractOrderId = (res: CheckoutResponse): string | undefined => {
    const dataObj = res?.data as
      | {
          _id?: string;
          id?: string;
          order?: { _id?: string; id?: string };
          orderId?: string;
        }
      | undefined;

    return (
      res?.orderId ||
      res?._id ||
      res?.id ||
      res?.order?._id ||
      dataObj?.orderId ||
      dataObj?._id ||
      dataObj?.id ||
      dataObj?.order?._id ||
      dataObj?.order?.id
    );
  };

  const fetchOrderDetails = async (
    orderId: string
  ): Promise<OrderDetails | null> => {
    try {
      const res = await apiRequest<OrderByIdResponse>(`/orders/${orderId}`);
      const dataObj = res?.data as
        | { order?: OrderDetails }
        | OrderDetails
        | undefined;
      const candidate =
        res?.order ||
        (dataObj && 'order' in dataObj ? dataObj.order : null) ||
        dataObj;

      if (candidate && typeof candidate === 'object' && '_id' in candidate) {
        return candidate as OrderDetails;
      }
      return null;
    } catch {
      return null;
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const checkoutRes = await apiRequest<CheckoutResponse>(
        '/orders/checkout',
        {
          method: 'POST',
          body: JSON.stringify({
            deliveryAddress: {
              fullName,
              phone,
              address,
              city,
              postalCode: postalCode || undefined,
            },
            paymentMethod,
          }),
        }
      );

      const orderId = extractOrderId(checkoutRes);
      const inlineOrder = extractOrderObject(checkoutRes);
      await refreshCart();

      if (paymentMethod === 'cod') {
        toast.success('Order placed successfully', {
          description: 'Cash on Delivery order confirmed.',
        });
        router.push(orderId ? `/success?orderId=${orderId}` : '/success');
        router.refresh();
        return;
      }

      if (!orderId) {
        throw new Error(
          'Order created, but orderId was missing from checkout response'
        );
      }

      if (!stripePromise) {
        throw new Error('Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY');
      }

      setLoadingOrder(true);
      if (inlineOrder) {
        setOrderDetails(inlineOrder);
      }

      const [intentRes, fetchedOrder] = await Promise.all([
        apiRequest<IntentResponse>('/payments/create-intent', {
          method: 'POST',
          body: JSON.stringify({ orderId }),
        }),
        inlineOrder ? Promise.resolve(inlineOrder) : fetchOrderDetails(orderId),
      ]);

      const secret =
        intentRes?.clientSecret ||
        intentRes?.data?.clientSecret ||
        intentRes?.data?.data?.clientSecret;

      const intentId =
        intentRes?.paymentIntentId ||
        intentRes?.data?.paymentIntentId ||
        intentRes?.data?.data?.paymentIntentId ||
        null;

      if (!secret) {
        throw new Error('Failed to receive Stripe clientSecret');
      }

      if (fetchedOrder) {
        setOrderDetails(fetchedOrder);
      }

      setPendingOrderId(orderId);
      setPaymentIntentId(intentId);
      setClientSecret(secret);
      toast.info('Payment session ready', {
        description: 'Enter your card details to complete the order.',
      });
    } catch (err: unknown) {
      toast.error('Checkout failed', {
        description: getErrorMessage(
          err,
          'Could not process your checkout. Please try again.'
        ),
      });
    } finally {
      setLoadingOrder(false);
      setSubmitting(false);
    }
  };

  // UPDATED: Confirm payment in backend before redirecting
  const finishStripeOrder = async (confirmedIntentId?: string) => {
    const intentIdToConfirm = confirmedIntentId || paymentIntentId;

    if (pendingOrderId && intentIdToConfirm) {
      try {
        await apiRequest('/payments/confirm', {
          method: 'POST',
          body: JSON.stringify({
            orderId: pendingOrderId,
            paymentIntentId: intentIdToConfirm,
          }),
        });
      } catch (err: unknown) {
        toast.warning('Payment completed, syncing status', {
          description: getErrorMessage(
            err,
            'Webhook or confirmation is still updating your order.'
          ),
        });
      }
    }

    await refreshCart();
    toast.success('Payment successful', {
      description: 'Your card payment is complete and order is confirmed.',
    });
    router.push(`/success?orderId=${pendingOrderId}`);
    router.refresh();
  };

  if (clientSecret && pendingOrderId && stripePromise) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8">
          <h1 className="mb-1 text-2xl font-bold text-slate-900">
            Complete Card Payment
          </h1>
          <p className="mb-6 text-sm text-slate-500">Order ID: {pendingOrderId}</p>

          {loadingOrder && !orderDetails ? (
            <div className="mb-6 h-40 animate-pulse rounded-2xl bg-slate-100" />
          ) : orderDetails ? (
            <div className="mb-6 space-y-4 rounded-2xl border border-green-100 bg-green-50/40 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-green-100 pb-3">
                <div>
                  <p className="text-xs text-slate-500">Order ID</p>
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    {orderDetails._id}
                  </p>
                  {orderDetails.transactionId && (
                    <p className="text-xs text-slate-500">
                      Txn: {orderDetails.transactionId}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                  {orderDetails.orderStatus} · {orderDetails.paymentStatus}
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-slate-900">
                  Items ({orderDetails.items?.length || 0})
                </p>
                {orderDetails.items?.map((item, idx) => (
                  <div
                    key={`${item.product}-${idx}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-11 w-11 rounded-lg border border-slate-200 object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.quantity} × ৳{item.unitPrice}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-slate-900">
                      ৳{item.lineTotal}
                    </p>
                  </div>
                ))}
              </div>

              {orderDetails.deliveryAddress && (
                <div className="border-t border-green-100 pt-3 text-sm">
                  <p className="mb-1 font-semibold text-slate-900">
                    Delivery Address
                  </p>
                  <p className="text-slate-700">
                    {orderDetails.deliveryAddress.fullName} ·{' '}
                    {orderDetails.deliveryAddress.phone}
                  </p>
                  <p className="text-slate-600">
                    {orderDetails.deliveryAddress.address},{' '}
                    {orderDetails.deliveryAddress.city}
                    {orderDetails.deliveryAddress.postalCode
                      ? ` - ${orderDetails.deliveryAddress.postalCode}`
                      : ''}
                  </p>
                </div>
              )}

              <div className="space-y-1.5 border-t border-green-100 pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>৳{orderDetails.subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span>
                    {orderDetails.deliveryCharge === 0
                      ? 'Free'
                      : `৳${orderDetails.deliveryCharge}`}
                  </span>
                </div>
                {orderDetails.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-৳{orderDetails.discount}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-green-200 pt-2 text-base font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span>৳{orderDetails.totalAmount}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-medium">Delivery To:</p>
              <p>
                {fullName} ({phone}) — {address}, {city}
                {postalCode ? ` - ${postalCode}` : ''}
              </p>
            </div>
          )}

          <Elements
            stripe={stripePromise}
            options={{ clientSecret, appearance: { theme: 'stripe' } }}
          >
            <StripeCheckoutBox
              orderId={pendingOrderId}
              onSuccess={finishStripeOrder}
              onError={() => router.push(`/fail?orderId=${pendingOrderId}`)}
            />
            <button
              type="button"
              onClick={() => router.push(`/cancel?orderId=${pendingOrderId}`)}
              className="mt-3 w-full rounded-full border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel Payment
            </button>
          </Elements>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Checkout</h1>

      <form
        onSubmit={handleCheckout}
        className="space-y-4 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Delivery Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
          />
          <input
            type="tel"
            required
            placeholder="Contact Number (e.g. 017XXXXXXXX)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
          />
        </div>

        <input
          type="text"
          required
          placeholder="Street / House / Road Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
          />
          <input
            type="text"
            placeholder="Postal Code (optional)"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500"
          />
        </div>

        <div className="pt-2">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">
            Payment Method
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-sm">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
              />
              <span>Cash on Delivery (COD)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-sm">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
              />
              <span>Stripe (Card)</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 w-full rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
        >
          {submitting
            ? 'Processing...'
            : paymentMethod === 'stripe'
              ? 'Continue to Card Payment'
              : 'Place Order'}
        </button>
      </form>
    </div>
  );
}