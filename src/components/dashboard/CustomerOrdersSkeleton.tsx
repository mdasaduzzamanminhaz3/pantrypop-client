export function CustomerOrdersSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-xl bg-slate-200/80" />
          <div className="h-4 w-64 max-w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-9 w-28 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
      </div>

      {/* Order Cards */}
      <div className="space-y-4">
        {[1, 2, 3].map((card) => (
          <div
            key={card}
            className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] ring-1 ring-slate-200/60 sm:p-6"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-xl bg-green-50" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 animate-pulse rounded-md bg-slate-200/80" />
                  <div className="h-3 w-24 animate-pulse rounded-md bg-slate-100" />
                </div>
              </div>
              <div className="h-6 w-24 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/60" />
            </div>

            {/* Items */}
            <div className="mt-4 space-y-3">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-36 animate-pulse rounded-md bg-slate-200/70" />
                      <div className="h-3 w-20 animate-pulse rounded-md bg-slate-100" />
                    </div>
                  </div>
                  <div className="h-4 w-14 animate-pulse rounded-md bg-slate-200/70" />
                </div>
              ))}
            </div>

            {/* Card Footer */}
            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-3.5 w-40 animate-pulse rounded-md bg-slate-100" />
                <div className="h-3.5 w-28 animate-pulse rounded-md bg-slate-100" />
              </div>
              <div className="h-5 w-24 animate-pulse rounded-md bg-green-100/80 sm:ml-auto" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
