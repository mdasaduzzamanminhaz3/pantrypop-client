'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, refreshCart } = useApp();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'stripe'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (authLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-green-50/70" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-green-100 bg-white p-10 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Please login to checkout</h1>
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

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await apiRequest('/orders/checkout', {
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
      });

      await refreshCart();
      router.push('/orders');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Checkout</h1>

      {error && (
        <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCheckout}
        className="space-y-4 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 className="text-lg font-semibold text-slate-900">Delivery Information</h2>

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
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Payment Method</h2>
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
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}