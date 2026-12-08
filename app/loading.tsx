import { MovieGridSkeleton } from "~/components/MovieGridSkeleton";

export default function Loading() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <div
        aria-hidden="true"
        className="flex flex-col gap-4 motion-safe:animate-pulse"
      >
        <div className="h-8 w-64 rounded bg-surface" />

        <div className="h-10 w-full max-w-md rounded-md bg-surface" />
      </div>

      <MovieGridSkeleton />
    </main>
  );
}
