export function CustomerCheckoutSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-32 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
      </div>

      {/* Form Card */}
      <div className="space-y-6 rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:p-8">
        <div className="space-y-4">
          <div className="h-5 w-44 animate-pulse rounded-lg bg-slate-200/80" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="h-3.5 w-20 animate-pulse rounded-md bg-slate-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-28 animate-pulse rounded-md bg-slate-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-3.5 w-40 animate-pulse rounded-md bg-slate-100" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="h-3.5 w-12 animate-pulse rounded-md bg-slate-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-32 animate-pulse rounded-md bg-slate-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>

        {/* Payment Method Cards */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="h-18 animate-pulse rounded-xl bg-green-50/70 ring-1 ring-green-200/60" />
            <div className="h-18 animate-pulse rounded-xl bg-slate-50 ring-1 ring-slate-200/60" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="h-11 w-full animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
      </div>
    </div>
  );
}
