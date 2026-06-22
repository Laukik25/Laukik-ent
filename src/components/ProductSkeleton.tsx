export function ProductSkeleton() {
  return (
    <div className="h-full rounded-xl border border-border bg-card shadow-card animate-pulse">
      {/* Image box placeholder */}
      <div className="h-48 sm:aspect-square w-full bg-slate-100 rounded-t-xl" />
      
      {/* Content placeholder */}
      <div className="p-5 space-y-4">
        <div className="h-4 w-1/3 bg-slate-100 rounded" />
        <div className="h-6 w-3/4 bg-slate-100 rounded" />
        <div className="h-10 w-full bg-slate-100 rounded" />
      </div>
    </div>
  );
}