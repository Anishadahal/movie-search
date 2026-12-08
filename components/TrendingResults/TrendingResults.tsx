import { TrendingGrid } from "~/components/TrendingGrid";
import { getTrendingMovies, getTrendingTvShows } from "~/lib/api";
import { FIRST_AIRED_LABEL, tvShowToCardItem } from "~/lib/media";

interface TrendingResultsProps {
  type?: "movie" | "tv";
}

export async function TrendingResults({
  type = "movie",
}: TrendingResultsProps) {
  const isTv = type === "tv";
  const items = isTv
    ? (await getTrendingTvShows()).map(tvShowToCardItem)
    : await getTrendingMovies();

  return (
    <section
      aria-labelledby="trending-results-heading"
      className="flex flex-col gap-4"
    >
      <h2
        id="trending-results-heading"
        className="text-lg font-medium text-foreground"
      >
        {isTv ? "Trending TV shows this week" : "Trending this week"}
      </h2>

      {isTv ? (
        <TrendingGrid
          movies={items}
          emptyMessage="No trending TV shows right now."
          hrefPrefix="/tv"
          yearLabel={FIRST_AIRED_LABEL}
        />
      ) : (
        <TrendingGrid movies={items} />
      )}
    </section>
  );
}
