import { redirect } from "next/navigation";

import { Pagination } from "~/components/Pagination";
import { ResultsHeading } from "~/components/SearchResults/ResultsHeading";
import { TrendingGrid } from "~/components/TrendingGrid";
import { searchTv } from "~/lib/api";
import type { Movie } from "~/types/movie";
import type { TvShow } from "~/types/tv";

interface TvSearchResultsProps {
  query: string;
  page: number;
}

// The card and grid expect a movie, so a show is mapped to the same shape.
function toCardItem(show: TvShow): Movie {
  return {
    id: show.id,
    title: show.name,
    overview: show.overview,
    posterPath: show.posterPath,
    backdropPath: show.backdropPath,
    voteAverage: show.voteAverage,
    releaseDate: show.firstAirDate,
  };
}

export async function TvSearchResults({ query, page }: TvSearchResultsProps) {
  const searchResult = await searchTv(query, page);

  const { results, totalResults, totalPages } = searchResult;

  if (totalPages > 0 && page > totalPages) {
    const params = new URLSearchParams({
      query,
      page: String(totalPages),
      type: "tv",
    });

    redirect(`/?${params.toString()}`);
  }

  const countText = `${totalResults} ${totalResults === 1 ? "result" : "results"} found`;

  return (
    <section className="flex flex-col gap-4">
      <ResultsHeading label={`TV results for "${query}", ${countText}`}>
        {`TV results for "${query}"`}
      </ResultsHeading>

      <p aria-hidden="true" className="text-sm text-muted">
        {countText}
      </p>

      <TrendingGrid
        movies={results.map(toCardItem)}
        emptyMessage="No TV shows match that search."
        hrefPrefix="/tv"
      />

      {results.length > 0 && (
        <Pagination
          query={query}
          page={searchResult.page}
          totalPages={totalPages}
          type="tv"
        />
      )}
    </section>
  );
}
