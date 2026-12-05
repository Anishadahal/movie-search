import { searchMovies } from "~/lib/api";

import { ResultsSection } from "./ResultsSection";

interface SearchResultsProps {
  query: string;
  page: number;
}

export async function SearchResults({ query, page }: SearchResultsProps) {
  const { results, totalResults, totalPages } = await searchMovies(query, page);

  return (
    <ResultsSection
      query={query}
      page={page}
      totalPages={totalPages}
      totalResults={totalResults}
      results={results}
      headingText={`Search results for "${query}"`}
      emptyMessage="No movies match that search."
    />
  );
}
