'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { CartApi, CartResponseData } from '@/lib/cart-api';
import { CartSummary } from '@/components/cart/CartSummary';
import { useApp } from '@/context/AppContext';

const EMPTY_CART: CartResponseData = {
  items: [],
  totalItems: 0,
  subtotal: 0,
};

export default function CartPage() {
  const router = useRouter();
  const { user, authLoading, refreshCart } = useApp();
  const [cart, setCart] = useState<CartResponseData>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');

  const role = (user?.role || '').toLowerCase();
  const isCustomer = role === 'customer';

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await CartApi.getCart();
      setCart(res?.data ?? EMPTY_CART);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (user && isCustomer) {
      void loadCart();
    } else {
      setLoading(false);
    }
  }, [authLoading, user, isCustomer, loadCart]);

  const handleUpdateQty = async (productId: string, nextQty: number) => {
    if (nextQty < 1) return;
    try {
      setBusyId(productId);
      setError('');
      const res = await CartApi.updateItem(productId, nextQty);
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update quantity');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      setBusyId(productId);
      setError('');
      const res = await CartApi.removeItem(productId);
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not remove item');
    } finally {
      setBusyId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      setClearing(true);
      setError('');
      const res = await CartApi.clearCart();
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not clear cart');
    } finally {
      setClearing(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-green-50/70" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-green-100 bg-white p-10 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Login required</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in to view and manage your grocery cart.
          </p>
          <Link
            href="/login?redirect=/cart"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (!isCustomer) {
    const dashboardHref =
      role === 'admin' ? '/dashboard/admin' : '/dashboard/manager';

    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Customer account required
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Store managers and admins cannot use the customer cart or place orders.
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

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-dashed border-green-200 bg-green-50/40 p-10">
          <ShoppingBag className="mx-auto h-10 w-10 text-green-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            Your cart is empty
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add fresh produce or pantry staples to get started.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Cart</h1>
        <Link
          href="/shop"
          className="text-sm font-semibold text-green-700 hover:underline"
        >
          Continue shopping
        </Link>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map((item) => {
            const p = item.product;
            const disabled = busyId === p._id || clearing;
            const atStockLimit =
              typeof p.stock === 'number' ? item.quantity >= p.stock : false;

            return (
              <div
                key={p._id}
                className="flex flex-col gap-4 rounded-3xl border border-green-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <img
                  src={
                    p.image ||
                    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'
                  }
                  alt={p.name}
                  className="h-20 w-20 rounded-2xl bg-green-50 object-cover"
                />

                <div className="flex-1">
                  <Link
                    href={`/shop/${p._id}`}
                    className="font-semibold text-slate-900 hover:text-green-700"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {p.storeName || 'Pantrypop Store'} • ৳{item.unitPrice} /{' '}
                    {p.unit || 'unit'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={disabled || item.quantity <= 1}
                    onClick={() => handleUpdateQty(p._id, item.quantity - 1)}
                    className="rounded-full border border-slate-200 p-2 hover:bg-green-50 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={disabled || atStockLimit}
                    onClick={() => handleUpdateQty(p._id, item.quantity + 1)}
                    className="rounded-full border border-slate-200 p-2 hover:bg-green-50 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-base font-bold text-green-700">
                    ৳{item.lineTotal}
                  </span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemove(p._id)}
                    className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4">
          <CartSummary
            totalItems={cart.totalItems}
            subtotal={cart.subtotal}
            onClearCart={handleClearCart}
            clearing={clearing}
          />
        </div>
      </div>
    </div>
  );
}
