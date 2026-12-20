'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { ArrowLeft, CreditCard, Truck, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { StripeCheckoutBox } from '@/components/StripeCheckoutBox';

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
  data?: {
    clientSecret?: string;
    data?: { clientSecret?: string };
  };
}

export default function CustomerCheckoutPage() {
  const router = useRouter();
  const { user, authLoading, refreshCart } = useApp();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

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
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-80 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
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
    setError('');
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
        router.push('/dashboard/customer/orders');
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

      if (!secret) {
        throw new Error('Failed to receive Stripe clientSecret');
      }

      if (fetchedOrder) {
        setOrderDetails(fetchedOrder);
      }

      setPendingOrderId(orderId);
      setClientSecret(secret);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoadingOrder(false);
      setSubmitting(false);
    }
  };

  const finishStripeOrder = async () => {
    await refreshCart();
    router.push(
      `/dashboard/customer/orders?orderId=${pendingOrderId}&payment=success`
    );
    router.refresh();
  };

  // Step 2: Stripe Payment View
  if (clientSecret && pendingOrderId && stripePromise) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Complete Card Payment
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Order ID: <span className="font-mono font-medium text-slate-700">{pendingOrderId}</span>
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:p-8">
          {loadingOrder && !orderDetails ? (
            <div className="mb-6 h-40 animate-pulse rounded-xl bg-slate-100" />
          ) : orderDetails ? (
            <div className="mb-6 space-y-4 rounded-xl bg-slate-50/80 p-5 ring-1 ring-slate-200/60">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/70 pb-3">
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
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-700 ring-1 ring-amber-200/70">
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
                          className="h-11 w-11 rounded-lg bg-white object-cover ring-1 ring-slate-200/70"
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
                <div className="border-t border-slate-200/70 pt-3 text-sm">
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

              <div className="space-y-1.5 border-t border-slate-200/70 pt-3 text-sm">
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
                  <div className="flex justify-between text-green-700">
                    <span>Discount</span>
                    <span>-৳{orderDetails.discount}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200/70 pt-2 text-base font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-green-700">
                    ৳{orderDetails.totalAmount}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 ring-1 ring-slate-200/60">
              <p className="font-medium text-slate-900">Delivery To:</p>
              <p className="mt-0.5">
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
            />
          </Elements>
        </div>
      </div>
    );
  }

  // Step 1: Delivery Info & Payment Method Form
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Confirm your delivery address and choose a payment method.
          </p>
        </div>

        <Link
          href="/dashboard/customer/cart"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCheckout}
        className="space-y-6 rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:p-8"
      >
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Delivery Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Contact Number
              </label>
              <input
                type="tel"
                required
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Street / House / Road Address
            </label>
            <input
              type="text"
              required
              placeholder="House 12, Road 4, Block B"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                City
              </label>
              <input
                type="text"
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Postal Code (optional)
              </label>
              <input
                type="text"
                placeholder="1212"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full rounded-xl bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-500/30"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Payment Method
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl p-4 text-sm transition ring-1 ${
                paymentMethod === 'cod'
                  ? 'bg-green-50/70 text-green-900 ring-green-300'
                  : 'bg-slate-50/50 text-slate-700 ring-slate-200/80 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  className="sr-only"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-green-600 ring-1 ring-slate-200/60">
                  <Truck className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="font-semibold">Cash on Delivery</p>
                  <p className="text-xs text-slate-500">Pay when you receive</p>
                </div>
              </div>
              {paymentMethod === 'cod' && (
                <CheckCircle2 className="h-4.5 w-4.5 text-green-600" />
              )}
            </label>

            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl p-4 text-sm transition ring-1 ${
                paymentMethod === 'stripe'
                  ? 'bg-green-50/70 text-green-900 ring-green-300'
                  : 'bg-slate-50/50 text-slate-700 ring-slate-200/80 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  className="sr-only"
                  checked={paymentMethod === 'stripe'}
                  onChange={() => setPaymentMethod('stripe')}
                />
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-green-600 ring-1 ring-slate-200/60">
                  <CreditCard className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="font-semibold">Stripe (Card)</p>
                  <p className="text-xs text-slate-500">
                    Secure online payment
                  </p>
                </div>
              </div>
              {paymentMethod === 'stripe' && (
                <CheckCircle2 className="h-4.5 w-4.5 text-green-600" />
              )}
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-green-50 py-3 text-sm font-semibold text-green-700 ring-1 ring-green-200 transition hover:bg-green-100 disabled:opacity-60"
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
