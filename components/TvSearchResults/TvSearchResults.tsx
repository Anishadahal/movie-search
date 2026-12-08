import { ResultsSection } from "~/components/SearchResults/ResultsSection";
import { searchTv } from "~/lib/api";
import { FIRST_AIRED_LABEL, tvShowToCardItem } from "~/lib/media";

interface TvSearchResultsProps {
  query: string;
  page: number;
}

export async function TvSearchResults({ query, page }: TvSearchResultsProps) {
  const { results, totalResults, totalPages } = await searchTv(query, page);

  return (
    <ResultsSection
      query={query}
      page={page}
      totalPages={totalPages}
      totalResults={totalResults}
      results={results.map(tvShowToCardItem)}
      headingText={`TV results for "${query}"`}
      emptyMessage="No TV shows match that search."
      hrefPrefix="/tv"
      yearLabel={FIRST_AIRED_LABEL}
      type="tv"
    />
  );
}
