export function TransactionsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-52 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-24 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((card) => (
          <div
            key={card}
            className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60"
          >
            <div className="space-y-2">
              <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-100" />
              <div className="h-7 w-20 animate-pulse rounded-lg bg-green-100/70" />
            </div>
            <div className="h-10 w-10 animate-pulse rounded-xl bg-green-50" />
          </div>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 lg:flex-row lg:items-center lg:justify-between">
        <div className="h-10 flex-1 animate-pulse rounded-xl bg-slate-100" />
        <div className="flex flex-wrap items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((tab) => (
            <div
              key={tab}
              className="h-7 w-16 animate-pulse rounded-full bg-slate-100"
            />
          ))}
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <div className="grid grid-cols-5 gap-4 border-b border-slate-100 bg-slate-50/60 px-5 py-3.5">
          <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-200/70" />
          <div className="h-3.5 w-20 animate-pulse rounded-md bg-slate-200/70" />
          <div className="h-3.5 w-16 animate-pulse rounded-md bg-slate-200/70" />
          <div className="h-3.5 w-14 animate-pulse rounded-md bg-slate-200/70" />
          <div className="ml-auto h-3.5 w-16 animate-pulse rounded-md bg-slate-200/70" />
        </div>

        <div className="divide-y divide-slate-100">
          {[1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-5 sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/80" />
                <div className="h-3 w-32 animate-pulse rounded-md bg-slate-100" />
              </div>
              <div className="space-y-1.5">
                <div className="h-4 w-28 animate-pulse rounded-md bg-slate-200/70" />
                <div className="h-3 w-36 animate-pulse rounded-md bg-slate-100" />
              </div>
              <div className="h-4 w-12 animate-pulse rounded-md bg-slate-100" />
              <div className="h-6 w-16 animate-pulse rounded-full bg-green-50" />
              <div className="h-5 w-16 animate-pulse rounded-lg bg-slate-200/80 sm:ml-auto" />
            </div>
          ))}
        </div>

        {/* Pagination Footer Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
          <div className="h-4 w-44 animate-pulse rounded-md bg-slate-200/70" />
          <div className="flex items-center gap-1.5">
            <div className="h-8 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-green-50" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-slate-100" />
            <div className="h-8 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
