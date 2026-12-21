export function AddProductSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
      </div>

      {/* Form Card */}
      <div className="space-y-5 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8">
        {/* Name & Store */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        </div>

        {/* Category & Unit */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-14 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        </div>

        {/* Price, Discount, Stock */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((col) => (
            <div key={col} className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/70" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/70" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
        </div>

        {/* Image Upload Box */}
        <div className="space-y-3 rounded-2xl border border-dashed border-green-200 bg-green-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1.5">
              <div className="h-4 w-36 animate-pulse rounded-md bg-green-100/80" />
              <div className="h-3 w-52 animate-pulse rounded-md bg-slate-200/60" />
            </div>
            <div className="h-8 w-28 animate-pulse rounded-full bg-white ring-1 ring-green-200/70" />
          </div>
          <div className="flex gap-2">
            <div className="h-11 flex-1 animate-pulse rounded-xl bg-white" />
            <div className="h-11 w-24 animate-pulse rounded-xl bg-green-100/70" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="h-12 w-full animate-pulse rounded-full bg-green-100/90" />
      </div>
    </div>
  );
}
