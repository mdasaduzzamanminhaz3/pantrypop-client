export function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Page Title */}
      <div className="mb-6 h-8 w-36 animate-pulse rounded-xl bg-green-100/70" />

      {/* Form Card */}
      <div className="space-y-5 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8">
        {/* Section Title */}
        <div className="h-5 w-44 animate-pulse rounded-lg bg-slate-200/80" />

        {/* Full Name & Phone */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
        </div>

        {/* Street Address */}
        <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />

        {/* City & Postal Code */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
        </div>

        {/* Payment Method Section */}
        <div className="space-y-3 pt-2">
          <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="h-13 animate-pulse rounded-2xl border border-green-100/80 bg-green-50/40" />
            <div className="h-13 animate-pulse rounded-2xl border border-slate-100 bg-slate-50/80" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-4 h-12 w-full animate-pulse rounded-full bg-green-100/90" />
      </div>
    </div>
  );
}
