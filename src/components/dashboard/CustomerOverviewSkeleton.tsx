export function CustomerOverviewSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-36 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-36 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
      </div>

      {/* 4 Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((card) => (
          <div
            key={card}
            className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60"
          >
            <div className="space-y-2.5">
              <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-100" />
              <div className="h-7 w-12 animate-pulse rounded-lg bg-green-100/70" />
            </div>
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-green-50" />
          </div>
        ))}
      </div>

      {/* Recent Orders Table Card */}
      <div className="rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60">
        <div className="mb-4 flex items-center justify-between">
          <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-200/80" />
          <div className="h-4 w-16 animate-pulse rounded-md bg-green-50" />
        </div>

        <div className="overflow-x-auto">
          <div className="grid min-w-[540px] grid-cols-5 gap-4 border-b border-slate-100 pb-3">
            <div className="h-3.5 w-16 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-3.5 w-24 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-3.5 w-16 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-3.5 w-12 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-3.5 w-12 animate-pulse rounded-md bg-slate-200/70" />
          </div>

          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="grid min-w-[540px] grid-cols-5 items-center gap-4 py-3.5"
              >
                <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200/80" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-green-50" />
                <div className="h-4 w-16 animate-pulse rounded-md bg-slate-100" />
                <div className="h-4 w-14 animate-pulse rounded-md bg-slate-200/70" />
                <div className="h-4 w-20 animate-pulse rounded-md bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
