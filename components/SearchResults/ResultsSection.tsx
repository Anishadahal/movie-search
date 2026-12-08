import { redirect } from "next/navigation";

import { FocusHeading } from "~/components/FocusHeading";
import { Pagination } from "~/components/Pagination";
import { TrendingGrid } from "~/components/TrendingGrid";
import type { Movie } from "~/types/movie";

interface ResultsSectionProps {
  query: string;
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
  headingText: string;
  emptyMessage: string;
  hrefPrefix?: string;
  yearLabel?: string;
  type?: "tv";
}

// Shared by movie and TV search results.
export function ResultsSection({
  query,
  page,
  totalPages,
  totalResults,
  results,
  headingText,
  emptyMessage,
  hrefPrefix,
  yearLabel,
  type,
}: ResultsSectionProps) {
  if (totalPages > 0 && page > totalPages) {
    const params = new URLSearchParams({
      query,
      page: String(totalPages),
      ...(type && { type }),
    });

    redirect(`/?${params.toString()}`);
  }

  const countText = `${totalResults} ${totalResults === 1 ? "result" : "results"} found`;

  return (
    <section className="flex flex-col gap-4">
      <FocusHeading
        label={`${headingText}, ${countText}`}
        className="text-lg font-medium text-foreground"
      >
        {headingText}
      </FocusHeading>

      <p aria-hidden="true" className="text-sm text-muted">
        {countText}
      </p>

      <TrendingGrid
        movies={results}
        emptyMessage={emptyMessage}
        hrefPrefix={hrefPrefix}
        yearLabel={yearLabel}
      />

      {results.length > 0 && (
        <Pagination
          query={query}
          page={page}
          totalPages={totalPages}
          type={type}
        />
      )}
    </section>
  );
}
