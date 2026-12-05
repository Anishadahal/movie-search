interface MovieGridSkeletonProps {
  count?: number;
}

export function MovieGridSkeleton({ count = 12 }: MovieGridSkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">Loading movies...</span>

      <div
        aria-hidden="true"
        className="flex flex-col gap-4 motion-safe:animate-pulse"
      >
        <div className="h-6 w-48 rounded bg-surface" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: count }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border bg-surface"
            >
              <div className="aspect-2/3 w-full bg-surface-hover" />

              <div className="flex flex-col gap-1 p-3">
                <div className="h-5 w-3/4 rounded bg-surface-hover" />
                <div className="h-4 w-1/2 rounded bg-surface-hover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
