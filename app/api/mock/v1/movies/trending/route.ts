import { trendingMovies } from "~/app/mocks/fixtures";
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(trendingMovies);
}
