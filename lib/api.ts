import "server-only";

import type {
  Movie,
  MovieDetails,
  MovieSearchResponse,
  Video,
} from "~/types/movie";
import type { TvSearchResponse, TvShow, TvShowDetails } from "~/types/tv";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local and point it at the running API.",
  );
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  });

  if (!response.ok) {
    throw new ApiError(
      `Request to ${path} failed with status ${response.status}`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

/** TMDB-backed trending movies fetch. */
export function getTrendingMovies(): Promise<Movie[]> {
  return apiFetch<Movie[]>("/movies/trending", { cache: "no-store" });
}

export function searchMovies(
  query: string,
  page = 1,
): Promise<MovieSearchResponse> {
  const params = new URLSearchParams({
    query: query.trim(),
    page: String(page),
  });

  return apiFetch<MovieSearchResponse>(`/movies/search?${params.toString()}`, {
    next: { revalidate: 60 },
  });
}

export function getMovieDetails(id: number): Promise<MovieDetails> {
  return apiFetch<MovieDetails>(`/movies/${id}`, {
    next: { revalidate: 3600 },
  });
}

export function getMovieVideos(id: number): Promise<Video[]> {
  return apiFetch<Video[]>(`/movies/${id}/videos`, {
    next: { revalidate: 3600 },
  });
}

/** Trending TV shows (prototype; see docs/TV_API_PROPOSAL.md). */
export function getTrendingTvShows(): Promise<TvShow[]> {
  return apiFetch<TvShow[]>("/tv/trending", { cache: "no-store" });
}

export function searchTv(query: string, page = 1): Promise<TvSearchResponse> {
  const params = new URLSearchParams({
    query: query.trim(),
    page: String(page),
  });

  return apiFetch<TvSearchResponse>(`/tv/search?${params.toString()}`, {
    next: { revalidate: 60 },
  });
}

export function getTvDetails(id: number): Promise<TvShowDetails> {
  return apiFetch<TvShowDetails>(`/tv/${id}`, { next: { revalidate: 3600 } });
}

export function getTvVideos(id: number): Promise<Video[]> {
  return apiFetch<Video[]>(`/tv/${id}/videos`, {
    next: { revalidate: 3600 },
  });
}
