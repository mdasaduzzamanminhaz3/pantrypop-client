export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10" aria-busy="true">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-2xl font-extrabold text-white shadow-[0_10px_30px_rgba(22,163,74,0.35)]">
          P
        </span>
        <div className="space-y-1">
          <p className="text-lg font-bold tracking-tight text-slate-900">PantryPop</p>
          <p className="text-sm text-slate-500">Loading fresh groceries...</p>
        </div>
        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-green-100">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-green-600" />
        </div>
      </div>
    </main>
  );
}
