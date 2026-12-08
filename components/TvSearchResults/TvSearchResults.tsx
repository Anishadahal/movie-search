import { ResultsSection } from "~/components/SearchResults/ResultsSection";
import { searchTv } from "~/lib/api";
import { FIRST_AIRED_LABEL } from "~/lib/media";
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
  const { results, totalResults, totalPages } = await searchTv(query, page);

  return (
    <ResultsSection
      query={query}
      page={page}
      totalPages={totalPages}
      totalResults={totalResults}
      results={results.map(toCardItem)}
      headingText={`TV results for "${query}"`}
      emptyMessage="No TV shows match that search."
      hrefPrefix="/tv"
      yearLabel={FIRST_AIRED_LABEL}
      type="tv"
    />
  );
}
