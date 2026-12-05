import { redirect } from "next/navigation";

import { Pagination } from "~/components/Pagination";
import { TrendingGrid } from "~/components/TrendingGrid";
import { searchMovies } from "~/lib/api";

import { ResultsHeading } from "./ResultsHeading";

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

  const countText = `${totalResults} ${totalResults === 1 ? "result" : "results"} found`;

  return (
    <section className="flex flex-col gap-4">
      <ResultsHeading label={`Search results for "${query}", ${countText}`}>
        {`Search results for "${query}"`}
      </ResultsHeading>

      <p aria-hidden="true" className="text-sm text-muted">
        {countText}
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
