'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { CartApi, CartResponseData } from '@/lib/cart-api';
import { useApp } from '@/context/AppContext';

const EMPTY_CART: CartResponseData = {
  items: [],
  totalItems: 0,
  subtotal: 0,
};

export default function CustomerCartPage() {
  const { user, authLoading, refreshCart } = useApp();
  const [cart, setCart] = useState<CartResponseData>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');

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
    if (user) {
      void loadCart();
    } else {
      setLoading(false);
    }
  }, [authLoading, user, loadCart]);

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
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-slate-200/70" />
        <div className="h-64 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/60" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {cart.totalItems} item{cart.totalItems === 1 ? '' : 's'} ready for checkout.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:bg-green-50 hover:text-green-700 hover:ring-green-200"
        >
          Continue shopping
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
          {error}
        </div>
      )}

      {/* Empty State */}
      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add fresh produce or daily pantry staples to get started.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-green-700 shadow-xs ring-1 ring-green-200 transition hover:bg-green-50"
          >
            Browse Shop
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-3 lg:col-span-8">
            {cart.items.map((item) => {
              const p = item.product;
              const disabled = busyId === p._id || clearing;
              const atStockLimit =
                typeof p.stock === 'number' ? item.quantity >= p.stock : false;

              return (
                <div
                  key={p._id}
                  className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:flex-row sm:items-center"
                >
                  <img
                    src={
                      p.image ||
                      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'
                    }
                    alt={p.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-slate-50 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shop/${p._id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-green-700"
                    >
                      {p.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.storeName || 'Pantrypop Store'} • ৳{item.unitPrice} /{' '}
                      {p.unit || 'unit'}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={disabled || item.quantity <= 1}
                      onClick={() => handleUpdateQty(p._id, item.quantity - 1)}
                      className="rounded-lg bg-slate-50 p-2 text-slate-600 ring-1 ring-slate-200/70 transition hover:bg-green-50 hover:text-green-700 disabled:opacity-40"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={disabled || atStockLimit}
                      onClick={() => handleUpdateQty(p._id, item.quantity + 1)}
                      className="rounded-lg bg-slate-50 p-2 text-slate-600 ring-1 ring-slate-200/70 transition hover:bg-green-50 hover:text-green-700 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Line Total & Remove */}
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-sm font-bold text-slate-900">
                      ৳{item.lineTotal}
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemove(p._id)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
              <h2 className="text-base font-semibold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items ({cart.totalItems})</span>
                  <span className="font-medium text-slate-900">
                    ৳{cart.subtotal}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery</span>
                  <span className="text-xs font-medium text-green-700">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  Subtotal
                </span>
                <span className="text-lg font-bold text-green-700">
                  ৳{cart.subtotal}
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <Link
                  href="/dashboard/customer/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-green-50 px-5 py-2.5 text-sm font-semibold text-green-700 ring-1 ring-green-200 transition hover:bg-green-100"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  disabled={clearing}
                  onClick={handleClearCart}
                  className="w-full rounded-full px-5 py-2 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                >
                  {clearing ? 'Clearing...' : 'Clear Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
