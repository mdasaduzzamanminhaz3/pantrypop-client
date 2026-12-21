export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="h-4 w-64 animate-pulse rounded-lg bg-slate-100" />
      </div>

      {/* Form Card */}
      <div className="space-y-5 rounded-3xl border border-green-100 bg-white p-6 shadow-xs sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-50 ring-1 ring-slate-200/60" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200/70" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        </div>

        <div className="pt-1">
          <div className="h-10 w-36 animate-pulse rounded-full bg-green-100/90" />
        </div>
      </div>
    </div>
  );
}
