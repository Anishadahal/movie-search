import { TrendingGrid } from "~/components/TrendingGrid";
import { getTrendingMovies } from "~/lib/api";

export async function TrendingResults() {
  const movies = await getTrendingMovies();

  return (
    <section
      aria-labelledby="trending-results-heading"
      className="flex flex-col gap-4"
    >
      <h2
        id="trending-results-heading"
        className="text-lg font-medium text-foreground"
      >
        Trending this week
      </h2>

      <TrendingGrid movies={movies} />
    </section>
  );
}
