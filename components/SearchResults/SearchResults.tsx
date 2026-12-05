import { redirect } from "next/navigation";

import { Pagination } from "~/components/Pagination";
import { TrendingGrid } from "~/components/TrendingGrid";
import { searchMovies } from "~/lib/api";

interface SearchResultsProps {
  query: string;
  page: number;
}

export async function SearchResults({ query, page }: SearchResultsProps) {
  const searchResult = await searchMovies(query, page);

  const { results, totalResults, totalPages } = searchResult;

  if (totalPages > 0 && page > totalPages) {
    const params = new URLSearchParams({
      query,
      page: String(totalPages),
    });

    redirect(`/?${params.toString()}`);
  }

  return (
    <section
      aria-labelledby="search-results-heading"
      className="flex flex-col gap-4"
    >
      <h2
        id="search-results-heading"
        className="text-lg font-medium text-foreground"
      >
        Search results for &quot;{query}&quot;
      </h2>

      <p role="status" className="text-sm text-muted">
        {totalResults} {totalResults === 1 ? "result" : "results"} found
      </p>

      <TrendingGrid
        movies={results}
        emptyMessage="No movies match that search."
      />

      {results.length > 0 && (
        <Pagination
          query={query}
          page={searchResult.page}
          totalPages={totalPages}
        />
      )}
    </section>
  );
}
