interface MediaDetailsSkeletonProps {
  label: string;
}

// Loading state that matches the MediaDetails layout.
export function MediaDetailsSkeleton({ label }: MediaDetailsSkeletonProps) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <div role="status">
        <span className="sr-only">{label}</span>

        <div
          aria-hidden="true"
          className="flex flex-col gap-8 motion-safe:animate-pulse"
        >
          <div className="h-5 w-32 rounded bg-surface" />

          <div className="flex flex-col gap-6 md:flex-row">
            <div className="aspect-2/3 w-48 shrink-0 rounded-lg bg-surface md:w-60" />

            <div className="flex w-full flex-col gap-4">
              <div className="h-8 w-2/3 rounded bg-surface" />
              <div className="h-4 w-1/3 rounded bg-surface" />
              <div className="h-4 w-1/2 rounded bg-surface" />
              <div className="h-20 w-full max-w-prose rounded bg-surface" />
            </div>
          </div>

          <div className="aspect-video w-full max-w-3xl rounded-lg bg-surface" />
        </div>
      </div>
    </main>
  );
}
