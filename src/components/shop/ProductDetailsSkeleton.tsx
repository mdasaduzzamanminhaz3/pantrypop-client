export function ProductDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb / Back link */}
        <div className="mb-6 flex items-center gap-2">
          <div className="h-4 w-16 animate-pulse rounded-md bg-slate-100" />
          <div className="h-4 w-3 animate-pulse rounded-md bg-slate-100" />
          <div className="h-4 w-28 animate-pulse rounded-md bg-green-50" />
        </div>

        {/* Main 2-column Product Section */}
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Gallery */}
          <div className="space-y-3 lg:col-span-6">
            <div className="aspect-square w-full animate-pulse rounded-3xl border border-green-100 bg-green-50/70" />
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((thumb) => (
                <div
                  key={thumb}
                  className="aspect-square animate-pulse rounded-2xl border border-green-100/80 bg-green-50/50"
                />
              ))}
            </div>
          </div>

          {/* Right: Details & Actions */}
          <div className="space-y-5 lg:col-span-6">
            <div className="h-6 w-32 animate-pulse rounded-full bg-green-50 ring-1 ring-green-200/70" />
            <div className="space-y-2.5">
              <div className="h-8 w-4/5 animate-pulse rounded-xl bg-slate-200/80" />
              <div className="h-4 w-44 animate-pulse rounded-md bg-slate-100" />
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <div className="h-8 w-24 animate-pulse rounded-lg bg-green-100/80" />
              <div className="h-5 w-16 animate-pulse rounded-md bg-slate-100" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-emerald-50" />
            </div>

            <div className="space-y-2 border-y border-slate-100 py-4">
              <div className="h-4 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-4 w-11/12 animate-pulse rounded-md bg-slate-100" />
              <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-100" />
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="h-12 w-32 animate-pulse rounded-full border border-slate-200 bg-slate-50" />
              <div className="h-12 flex-1 animate-pulse rounded-full bg-green-100/90" />
            </div>

            {/* Store Meta Card */}
            <div className="h-20 w-full animate-pulse rounded-2xl border border-green-100 bg-green-50/40" />
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-14 space-y-5 border-t border-slate-100 pt-10">
          <div className="flex items-center justify-between">
            <div className="h-6 w-44 animate-pulse rounded-lg bg-slate-200/80" />
            <div className="h-4 w-20 animate-pulse rounded-md bg-green-50" />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((card) => (
              <div
                key={card}
                className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xs"
              >
                <div className="h-44 w-full animate-pulse bg-green-50/70" />
                <div className="space-y-2.5 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-200/70" />
                  <div className="h-3 w-1/2 animate-pulse rounded-md bg-slate-100" />
                  <div className="h-5 w-16 animate-pulse rounded-md bg-green-100/70" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
