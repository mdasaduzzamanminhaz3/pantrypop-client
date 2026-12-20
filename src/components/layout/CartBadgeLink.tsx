'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

interface CartBadgeLinkProps {
  count: number;
}

export function CartBadgeLink({ count }: CartBadgeLinkProps) {
  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition"
      aria-label="Cart"
    >
      <ShoppingCart className="h-4 w-4" />
      <span className="hidden sm:inline">Cart</span>
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-semibold text-white">
        {count}
      </span>
    </Link>
  );
}
