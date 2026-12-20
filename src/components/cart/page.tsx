'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useApp } from '@/context/AppContext';

interface CartItem {
  product: {
    _id: string;
    name: string;
    image?: string;
    unit?: string;
    storeName?: string;
    stock?: number;
  };
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CartData {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export default function CartPage() {
  const { user, authLoading, refreshCart } = useApp();
  const [cart, setCart] = useState<CartData>({ items: [], totalItems: 0, subtotal: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiRequest<{ data?: CartData }>('/cart');
      setCart(res?.data ?? { items: [], totalItems: 0, subtotal: 0 });
    } catch (err: any) {
      setError(err?.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        void loadCart();
      } else {
        setLoading(false);
      }
    }
  }, [authLoading, user, loadCart]);

  const handleUpdateQty = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      setBusyId(productId);
      setError('');
      const res = await apiRequest<{ data?: CartData }>(`/cart/items/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      setCart(res?.data ?? { items: [], totalItems: 0, subtotal: 0 });
      await refreshCart();
    } catch (err: any) {
      setError(err?.message || 'Could not update quantity');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      setBusyId(productId);
      setError('');
      const res = await apiRequest<{ data?: CartData }>(`/cart/items/${productId}`, {
        method: 'DELETE',
      });
      setCart(res?.data ?? { items: [], totalItems: 0, subtotal: 0 });
      await refreshCart();
    } catch (err: any) {
      setError(err?.message || 'Could not remove item');
    } finally {
      setBusyId(null);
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
          <h1 className="text-2xl font-bold text-slate-900">Please login to view your cart</h1>
          <Link
            href="/login?redirect=/cart"
            className="mt-5 inline-flex rounded-full bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-dashed border-green-200 bg-green-50/40 p-10">
          <ShoppingBag className="mx-auto h-10 w-10 text-green-600" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="mt-1 text-sm text-slate-500">Add fresh groceries to start an order.</p>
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

  const deliveryCharge = cart.subtotal >= 1000 ? 0 : 60;
  const totalPayable = cart.subtotal + deliveryCharge;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My Cart</h1>

      {error && (
        <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map((item) => {
            const p = item.product;
            const disabled = busyId === p._id;
            return (
              <div
                key={p._id}
                className="flex flex-col gap-4 rounded-3xl border border-green-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <img
                  src={p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'}
                  alt={p.name}
                  className="h-20 w-20 rounded-2xl object-cover bg-green-50"
                />
                <div className="flex-1">
                  <h2 className="font-semibold text-slate-900">{p.name}</h2>
                  <p className="text-xs text-slate-500">
                    {p.storeName || 'Pantrypop Store'} • ৳{item.unitPrice} / {p.unit || 'unit'}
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
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleUpdateQty(p._id, item.quantity + 1)}
                    className="rounded-full border border-slate-200 p-2 hover:bg-green-50 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-base font-bold text-green-700">৳{item.lineTotal}</span>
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
          <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total Items</span>
                <span>{cart.totalItems}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>৳{cart.subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span>{deliveryCharge === 0 ? 'Free' : `৳${deliveryCharge}`}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="text-green-700">৳{totalPayable}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}