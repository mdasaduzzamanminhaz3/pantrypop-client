export function ManagerOrdersSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-44 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100" />
      </div>

      {/* Table Skeleton */}
      <div className="overflow-x-auto rounded-3xl border border-green-100 bg-white shadow-xs">
        <div className="min-w-[780px]">
          {/* Table Header */}
          <div className="grid grid-cols-6 gap-4 border-b border-green-100 bg-green-50/50 px-4 py-3.5">
            <div className="h-3.5 w-16 animate-pulse rounded-md bg-green-200/60" />
            <div className="h-3.5 w-20 animate-pulse rounded-md bg-green-200/60" />
            <div className="h-3.5 w-12 animate-pulse rounded-md bg-green-200/60" />
            <div className="h-3.5 w-14 animate-pulse rounded-md bg-green-200/60" />
            <div className="h-3.5 w-16 animate-pulse rounded-md bg-green-200/60" />
            <div className="h-3.5 w-24 animate-pulse rounded-md bg-green-200/60" />
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="grid grid-cols-6 items-center gap-4 px-4 py-4"
              >
                <div className="space-y-1.5">
                  <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200/80" />
                  <div className="h-3 w-14 animate-pulse rounded-md bg-slate-100" />
                </div>

                <div className="space-y-1.5">
                  <div className="h-4 w-28 animate-pulse rounded-md bg-slate-200/70" />
                  <div className="h-3 w-24 animate-pulse rounded-md bg-slate-100" />
                </div>

                <div className="h-4 w-20 animate-pulse rounded-md bg-slate-100" />

                <div className="h-4 w-16 animate-pulse rounded-md bg-slate-200/80" />

                <div className="h-6 w-16 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />

                <div className="h-8 w-28 animate-pulse rounded-xl bg-slate-100 ring-1 ring-slate-200/70" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
