export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded bg-beige motion-reduce:animate-none ${className}`} />;
}

/** Placeholder for a grid of cards while results load. */
export function CardGridSkeleton({ count = 8, aspect = "aspect-[4/5]" }: { count?: number; aspect?: string }) {
  return (
    <div role="status" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className={`${aspect} w-full rounded-md`} />
          <Skeleton className="mt-4 h-3 w-1/3" />
          <Skeleton className="mt-2 h-5 w-4/5" />
          <Skeleton className="mt-2 h-3 w-full" />
        </div>
      ))}
    </div>
  );
}
