export function MyStoreSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-full bg-green-100/80" />
      </div>

      {/* Product Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((card) => (
          <div
            key={card}
            className="flex h-full flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xs"
          >
            {/* Image Placeholder */}
            <div className="relative h-48 w-full animate-pulse bg-green-50/80">
              <div className="absolute right-3 top-3 h-6 w-24 rounded-full bg-white/90" />
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-5">
              <div className="h-3.5 w-24 animate-pulse rounded-md bg-green-100/70" />
              <div className="mt-2 h-5 w-44 animate-pulse rounded-lg bg-slate-200/80" />
              <div className="mt-1.5 h-3.5 w-32 animate-pulse rounded-md bg-slate-100" />

              <div className="mt-3 space-y-1.5">
                <div className="h-3.5 w-full animate-pulse rounded-md bg-slate-100" />
                <div className="h-3.5 w-4/5 animate-pulse rounded-md bg-slate-100" />
              </div>

              <div className="mt-auto pt-5">
                <div className="mb-4 flex items-baseline gap-2">
                  <div className="h-6 w-16 animate-pulse rounded-lg bg-slate-200/80" />
                  <div className="h-4 w-12 animate-pulse rounded-md bg-slate-100" />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="h-9 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
                  <div className="h-9 animate-pulse rounded-full bg-red-50/80 ring-1 ring-red-200/50" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
