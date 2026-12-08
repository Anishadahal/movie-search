import { MovieCard } from "~/components/MovieCard";
import type { Movie } from "~/types/movie";

export interface TrendingGridProps {
  movies: Movie[];
  emptyMessage?: string;
  hrefPrefix?: string;
  yearLabel?: string;
}

export function TrendingGrid({
  movies,
  emptyMessage = "No trending movies right now.",
  hrefPrefix,
  yearLabel,
}: TrendingGridProps) {
  if (movies.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {movies.map((movie, index) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          hrefPrefix={hrefPrefix}
          yearLabel={yearLabel}
          priority={index === 0}
        />
      ))}
    </div>
  );
}
