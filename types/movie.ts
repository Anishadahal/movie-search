export interface Movie {
  id: number;
  title: string;
  overview: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  releaseDate: string | null;
}

export interface MovieSearchResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}

export interface MovieDetails extends Movie {
  runtime: number | null;
  tagline: string | null;
  genres: string[];
}

export interface Video {
  key: string;
  name: string;
  site: string;
  type: string;
}
