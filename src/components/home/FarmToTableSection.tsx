import Link from 'next/link';
import { ArrowRight, Store, BarChart3, PackageCheck } from 'lucide-react';

export function FarmToTableSection() {
  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl bg-green-50/75 px-5 py-7 shadow-[0_8px_30px_rgba(22,163,74,0.06)] sm:px-8 sm:py-9 lg:px-12">
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Content */}
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-green-700 shadow-xs">
              <Store className="h-3.5 w-3.5" />
              Partner With Pantrypop
            </span>

            <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Manage a Local Store? Scale With Pantrypop
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Track low stock automatically, manage order fulfillment stages, and
              monitor your store revenue from one clean dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Open Store Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/manager"
                className="inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:text-green-700"
              >
                Manager Portal
              </Link>
            </div>
          </div>

          {/* Right Highlights */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="flex items-start gap-3.5 rounded-2xl bg-white p-4 shadow-[0_4px_18px_rgba(22,163,74,0.05)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <PackageCheck className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Live Inventory & Alerts
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Stay ahead of low-stock and out-of-stock products in real time.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl bg-white p-4 shadow-[0_4px_18px_rgba(22,163,74,0.05)]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Clear Revenue Analytics
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Monitor orders, cancellations, and daily store performance easily.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
