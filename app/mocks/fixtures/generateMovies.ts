import type { Movie } from "~/types/movie";

interface GenerateMoviesOptions {
  titlePrefix: string;
  count: number;
  startId: number;
}

export function generateMovies({
  titlePrefix,
  count,
  startId,
}: GenerateMoviesOptions): Movie[] {
  return Array.from({ length: count }, (_, index) => {
    const sequence = index + 1;

    return {
      id: startId + index,
      title: `${titlePrefix}: Mock Movie ${sequence}`,
      overview: `Synthetic movie fixture ${sequence} for testing search and pagination.`,
      posterPath: null,
      backdropPath: null,
      voteAverage: 5 + (index % 5),
      releaseDate: null,
    };
  });
}
