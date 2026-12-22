export function ShopSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-8 w-40 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-11 w-full animate-pulse rounded-full bg-slate-100 ring-1 ring-slate-200/70 sm:w-80" />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-hidden pb-1">
        {[20, 28, 24, 32, 24, 28, 20].map((widthClass, i) => (
          <div
            key={i}
            style={{ width: `${widthClass * 4}px` }}
            className={`h-9 shrink-0 animate-pulse rounded-full ${
              i === 0
                ? 'bg-green-100/80 ring-1 ring-green-200/70'
                : 'bg-slate-100'
            }`}
          />
        ))}
      </div>

      {/* Product Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xs"
          >
            <div className="relative h-48 w-full animate-pulse bg-green-50/70">
              <div className="absolute left-3 top-3 h-5 w-16 rounded-full bg-white/90" />
            </div>

            <div className="flex flex-1 flex-col p-4">
              <div className="h-3 w-24 animate-pulse rounded-md bg-green-100/70" />
              <div className="mt-2 h-5 w-4/5 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="mt-1.5 h-3.5 w-24 animate-pulse rounded-md bg-slate-100" />

              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <div className="flex items-baseline gap-2">
                  <div className="h-5 w-14 animate-pulse rounded-md bg-slate-200/80" />
                  <div className="h-3.5 w-10 animate-pulse rounded-md bg-slate-100" />
                </div>
                <div className="h-9 w-24 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
