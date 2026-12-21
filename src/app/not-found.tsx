'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, ShoppingBag, SearchX } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-[calc(100vh-6rem)] items-center justify-center bg-slate-50/70 px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-green-100 bg-white p-8 text-center shadow-[0_12px_36px_rgba(22,163,74,0.08)] sm:p-10">
        {/* Brand Header */}
        <div className="mb-6 inline-flex items-center gap-2.5 rounded-full bg-green-50/80 px-4 py-1.5 ring-1 ring-green-200/70">
          <img
            src="/logo1.png"
            alt="Pantrypop logo"
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="text-xs font-bold tracking-wide text-slate-900">
            PANTRY<span className="text-green-600">POP</span>
          </span>
        </div>

        {/* Visual Badge */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600 ring-1 ring-green-200/70">
          <SearchX className="h-8 w-8" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">
          Error 404
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Page not found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          The aisle or route you are looking for may have moved, expired, or
          never existed. Head back to the storefront or return to your previous
          screen.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-green-50 px-5 py-2.5 text-sm font-semibold text-green-700 ring-1 ring-green-200/80 transition hover:bg-green-100"
          >
            <ShoppingBag className="h-4 w-4" />
            Browse Shop
          </Link>

          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-green-200 hover:text-green-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
