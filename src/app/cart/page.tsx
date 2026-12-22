'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CartApi, CartResponseData } from '@/lib/cart-api';
import { CartSummary } from '@/components/cart/CartSummary';
import { useApp } from '@/context/AppContext';
import { CartSkeleton } from '@/components/cart/CartSkeleton';

const EMPTY_CART: CartResponseData = {
  items: [],
  totalItems: 0,
  subtotal: 0,
};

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

export default function CartPage() {
  const router = useRouter();
  const { user, authLoading, refreshCart } = useApp();
  const [cart, setCart] = useState<CartResponseData>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const role = (user?.role || '').toLowerCase();
  const isCustomer = role === 'customer';

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await CartApi.getCart();
      setCart(res?.data ?? EMPTY_CART);
    } catch (err: unknown) {
      toast.error('Failed to load cart', {
        description: getErrorMessage(
          err,
          'Please check your connection and try again.'
        ),
      });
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

  const handleUpdateQty = async (
    productId: string,
    productName: string,
    nextQty: number,
    stock?: number
  ) => {
    if (nextQty < 1) return;

    if (typeof stock === 'number' && nextQty > stock) {
      toast.warning('Stock limit reached', {
        description: `Only ${stock} item(s) of ${productName} available in stock.`,
      });
      return;
    }

    try {
      setBusyId(productId);
      const res = await CartApi.updateItem(productId, nextQty);
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
      toast.success('Cart updated', {
        description: `${productName} quantity set to ${nextQty}.`,
      });
    } catch (err: unknown) {
      toast.error('Could not update quantity', {
        description: getErrorMessage(err, 'Please try again in a moment.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId: string, productName: string) => {
    try {
      setBusyId(productId);
      const res = await CartApi.removeItem(productId);
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
      toast.success('Item removed', {
        description: `${productName} has been removed from your cart.`,
      });
    } catch (err: unknown) {
      toast.error('Could not remove item', {
        description: getErrorMessage(err, 'Please try again in a moment.'),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      setClearing(true);
      const res = await CartApi.clearCart();
      setCart(res?.data ?? EMPTY_CART);
      await refreshCart();
      toast.success('Cart cleared', {
        description: 'All items have been removed from your cart.',
      });
    } catch (err: unknown) {
      toast.error('Could not clear cart', {
        description: getErrorMessage(err, 'Please try again in a moment.'),
      });
    } finally {
      setClearing(false);
    }
  };

  if (authLoading || loading) {
    return <CartSkeleton />;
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
                className="flex items-start gap-3 rounded-3xl border border-green-100 bg-white p-3 shadow-xs sm:items-center sm:gap-4 sm:p-4"
              >
                <img
                  src={
                    p.image ||
                    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'
                  }
                  alt={p.name}
                  className="h-24 w-24 shrink-0 rounded-2xl bg-green-50 object-cover sm:h-20 sm:w-20"
                />

                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="min-w-0 flex-1">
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

                <div className="flex items-center justify-between gap-2 sm:contents">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={disabled || item.quantity <= 1}
                    onClick={() =>
                      handleUpdateQty(p._id, p.name, item.quantity - 1, p.stock)
                    }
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
                    onClick={() =>
                      handleUpdateQty(p._id, p.name, item.quantity + 1, p.stock)
                    }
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
                    onClick={() => handleRemove(p._id, p.name)}
                    className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                </div>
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
