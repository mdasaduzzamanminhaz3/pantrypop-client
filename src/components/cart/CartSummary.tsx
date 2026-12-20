'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface CartSummaryProps {
  totalItems: number;
  subtotal: number;
  onClearCart?: () => void;
  clearing?: boolean;
}

export function CartSummary({
  totalItems,
  subtotal,
  onClearCart,
  clearing = false,
}: CartSummaryProps) {
  const deliveryCharge = subtotal >= 1000 ? 0 : 60;
  const totalPayable = subtotal + deliveryCharge;

  return (
    <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-xs">
      <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

      <div className="mt-4 space-y-2.5 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Total Items</span>
          <span className="font-medium text-slate-900">{totalItems}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="font-medium text-slate-900">৳{subtotal}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Delivery Charge</span>
          <span className="font-medium text-slate-900">
            {deliveryCharge === 0 ? 'Free' : `৳${deliveryCharge}`}
          </span>
        </div>
        <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
          <span>Estimated Total</span>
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

      {onClearCart && (
        <button
          type="button"
          onClick={onClearCart}
          disabled={clearing}
          className="mt-2.5 w-full rounded-full border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {clearing ? 'Clearing...' : 'Clear Cart'}
        </button>
      )}
    </div>
  );
}