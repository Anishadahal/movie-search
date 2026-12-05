import { NextResponse } from "next/server";

import { tvShows } from "~/app/mocks/fixtures/tvShows";
import { problem } from "~/app/mocks/problem";
import { PAGE_SIZE, VALID_NUMBER_REGEX } from "~/app/mocks/search";
import type { TvSearchResponse, TvShow } from "~/types/tv";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() ?? "").toLowerCase();
  const pageNumber = searchParams.get("page") ?? "1";

  const page = Number(pageNumber);

  if (!query) {
    return problem(
      400,
      "Invalid Request",
      "The 'query' parameter is required.",
    );
  }

  if (!VALID_NUMBER_REGEX.test(pageNumber) || page < 1 || page > 500) {
    return problem(
      400,
      "Invalid Request",
      "The page number should be an integer from 1 to 500.",
    );
  }

  if (query === "error") {
    return problem(
      503,
      "Service unavailable",
      "The TV service is temporarily unavailable.",
    );
  }

  if (query === "slow") {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 3000);
    });
  }

  let filteredShows: TvShow[];

  if (query === "slow") {
    filteredShows = tvShows;
  } else if (query === "noresults") {
    filteredShows = [];
  } else {
    filteredShows = tvShows.filter((show) =>
      show.name.toLowerCase().includes(query),
    );
  }

  const totalResults = filteredShows.length;
  const totalPages = Math.ceil(totalResults / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;

  const response: TvSearchResponse = {
    page,
    totalPages,
    totalResults,
    results: filteredShows.slice(startIndex, startIndex + PAGE_SIZE),
  };

  return NextResponse.json(response);
}
