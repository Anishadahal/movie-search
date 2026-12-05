import { Suspense } from "react";

import { MovieGridSkeleton } from "~/components/MovieGridSkeleton";
import { SearchBar } from "~/components/SearchBar";
import { SearchResults } from "~/components/SearchResults";
import { TrendingResults } from "~/components/TrendingResults";

// Renders per-request rather than being statically generated at build time,
// since this page depends on the .NET API being reachable — which it isn't
// during `next build` in CI.
export const dynamic = "force-dynamic";

interface HomePageParams {
  searchParams: Promise<{
    query?: string | string[];
    page?: string | string[];
  }>;
}

export default async function HomePage({ searchParams }: HomePageParams) {
  const params = await searchParams;

  const query = typeof params.query === "string" ? params.query.trim() : "";

  const requestedPage =
    typeof params.page === "string" ? Number(params.page) : 1;

  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 500
      ? requestedPage
      : 1;

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-foreground">
          Movie Search Case
        </h1>

        <SearchBar key={query} defaultQuery={query} />
      </header>

      {query ? (
        <Suspense key={`${query}-${page}`} fallback={<MovieGridSkeleton />}>
          <SearchResults query={query} page={page} />
        </Suspense>
      ) : (
        <Suspense fallback={<MovieGridSkeleton />}>
          <TrendingResults />
        </Suspense>
      )}
    </main>
  );
}
