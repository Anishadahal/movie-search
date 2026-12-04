import { redirect } from "next/navigation";

import { SearchBar } from "~/components/SearchBar";
import { TrendingGrid } from "~/components/TrendingGrid";
import { Pagination } from "~/components/Pagination";
import { getTrendingMovies, searchMovies } from "~/lib/api";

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

  const searchResult = query ? await searchMovies(query, page) : null;

  // Redirect out-of-range pages to the last available page.
  if (
    searchResult &&
    searchResult.totalPages > 0 &&
    page > searchResult.totalPages
  ) {
    const redirectParams = new URLSearchParams({
      query,
      page: String(searchResult.totalPages),
    });

    redirect(`/?${redirectParams.toString()}`);
  }

  const movies = searchResult
    ? searchResult.results
    : await getTrendingMovies();

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-foreground">
          Movie Search Case
        </h1>

        <SearchBar key={query} defaultQuery={query} />
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium text-foreground">
          {query ? `Search results for "${query}"` : "Trending this week"}
        </h2>

        {searchResult && (
          <p className="text-sm text-foreground/70">
            {searchResult.totalResults} results found
          </p>
        )}

        <TrendingGrid
          movies={movies}
          emptyMessage={query ? "No movies match that search." : undefined}
        />

        {searchResult && (
          <Pagination
            query={query}
            page={searchResult.page}
            totalPages={searchResult.totalPages}
          />
        )}
      </section>
    </main>
  );
}
