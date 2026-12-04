import type { Movie } from "~/types/movie";
import movies from "~/app/mocks/fixtures/movies.json";
import { NextResponse } from "next/server";

export function GET() {
  const trendingMovies: Movie[] = movies.slice(0, 10);

  return NextResponse.json(trendingMovies);
}
