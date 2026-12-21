export function CustomerCartSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-32 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-48 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-8">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:flex-row sm:items-center"
            >
              <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-green-50" />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-48 max-w-full animate-pulse rounded-md bg-slate-200/80" />
                <div className="h-3 w-36 animate-pulse rounded-md bg-slate-100" />
              </div>

              <div className="flex items-center gap-2">
                <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-6 animate-pulse rounded-md bg-slate-200/70" />
                <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="h-4 w-14 animate-pulse rounded-md bg-green-100/80" />
                <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
            <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200/80" />

            <div className="mt-4 space-y-3 border-b border-slate-100 pb-4">
              <div className="flex justify-between">
                <div className="h-4 w-20 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-12 animate-pulse rounded-md bg-slate-200/70" />
              </div>
              <div className="flex justify-between">
                <div className="h-4 w-16 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-28 animate-pulse rounded-md bg-green-50" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="h-4 w-16 animate-pulse rounded-md bg-slate-200/80" />
              <div className="h-6 w-16 animate-pulse rounded-lg bg-green-100/80" />
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="h-10 w-full animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
              <div className="h-8 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
