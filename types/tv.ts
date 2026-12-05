export interface TvShow {
  id: number;
  name: string;
  overview: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  firstAirDate: string | null;
}

export interface TvSearchResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: TvShow[];
}

export interface TvShowDetails extends TvShow {
  lastAirDate: string | null;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
  tagline: string | null;
  genres: string[];
}
