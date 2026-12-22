export function CartSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Skeleton */}
      <div className="mb-6 flex items-center justify-between">
        <div className="h-8 w-32 animate-pulse rounded-xl bg-green-100/70" />
        <div className="h-4 w-32 animate-pulse rounded-lg bg-slate-200/80" />
      </div>

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Cart Items List */}
        <div className="space-y-4 lg:col-span-8">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-3xl border border-green-100 bg-white p-3 shadow-xs sm:items-center sm:gap-4 sm:p-4"
            >
              {/* Product Image */}
              <div className="h-24 w-24 shrink-0 animate-pulse rounded-2xl bg-green-50 sm:h-20 sm:w-20" />

              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              {/* Product Title & Store Meta */}
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-4 w-2/3 max-w-[220px] animate-pulse rounded-lg bg-slate-200/80" />
                <div className="h-3 w-1/2 max-w-[160px] animate-pulse rounded-md bg-slate-100" />
              </div>

              <div className="flex items-center justify-between gap-2 sm:contents">
              {/* Quantity Controls */}
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
                <div className="h-4 w-8 animate-pulse rounded-md bg-slate-200/70" />
                <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
              </div>

              {/* Line Total & Delete Button */}
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="h-5 w-16 animate-pulse rounded-lg bg-green-100/80" />
                <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
              </div>
              </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-green-100 bg-white p-6 shadow-xs">
            <div className="h-6 w-36 animate-pulse rounded-xl bg-slate-200/80" />

            <div className="mt-6 space-y-3 border-b border-slate-100 pb-5">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-10 animate-pulse rounded-md bg-slate-200/70" />
              </div>
              <div className="flex items-center justify-between">
                <div className="h-4 w-20 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-16 animate-pulse rounded-md bg-slate-200/70" />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <div className="h-5 w-16 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="h-6 w-20 animate-pulse rounded-lg bg-green-100/80" />
            </div>

            <div className="mt-6 space-y-3">
              <div className="h-11 w-full animate-pulse rounded-full bg-green-100/90" />
              <div className="h-10 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
