import { NextResponse } from "next/server";

import { trendingTvShows } from "~/app/mocks/fixtures/tvShows";

export function GET() {
  return NextResponse.json(trendingTvShows);
}
