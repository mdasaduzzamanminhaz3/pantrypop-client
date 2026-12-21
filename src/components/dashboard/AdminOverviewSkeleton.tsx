export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-44 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-40 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
      </div>

      {/* 8 Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60"
          >
            <div className="space-y-2.5">
              <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-100" />
              <div className="h-7 w-16 animate-pulse rounded-lg bg-green-100/70" />
            </div>
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-green-50" />
          </div>
        ))}
      </div>

      {/* Overview Chart Skeleton */}
      <div className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <div className="space-y-2">
          <div className="h-5 w-40 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-3.5 w-80 max-w-full animate-pulse rounded-md bg-slate-100" />
        </div>

        <div className="mt-6 flex h-64 items-end gap-3 rounded-2xl bg-green-50/30 px-4 pb-4 pt-8 ring-1 ring-green-100/60">
          {[55, 40, 68, 85, 74, 35, 62].map((heightPct, i) => (
            <div
              key={i}
              className="flex flex-1 flex-col items-center gap-2"
            >
              <div
                className="w-full animate-pulse rounded-t-xl bg-green-100/90"
                style={{ height: `${heightPct}%` }}
              />
              <div className="h-3 w-12 animate-pulse rounded-md bg-slate-200/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
