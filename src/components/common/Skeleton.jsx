export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="animate-pulse space-y-3 rounded-xl border border-border bg-surface p-5">
      <div className="h-4 w-1/3 rounded bg-raised" />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <div key={i} className="h-3 rounded bg-raised" style={{ width: `${80 - i * 18}%` }} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 3, lines = 3 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </div>
  );
}

export function SkeletonList({ count = 3, lines = 2 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </div>
  );
}
