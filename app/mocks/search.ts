import { NextResponse } from "next/server";
import { problem } from "./problem";

export const PAGE_SIZE = 20;
export const VALID_NUMBER_REGEX = /^\d+$/;

interface SearchFixturesOptions<T> {
  request: Request;
  items: T[];
  getTitle: (item: T) => string;
  serviceName: string; // Used in the 503 message, e.g. "movie" or "TV".
}

// Shared by the movie and TV search mocks: validation, trigger queries
// (error, slow, noresults) and paging.
export async function searchFixtures<T>({
  request,
  items,
  getTitle,
  serviceName,
}: SearchFixturesOptions<T>) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() ?? "").toLowerCase();
  const pageNumber = searchParams.get("page") ?? "1";

  const page = Number(pageNumber);

  //validate search query
  if (!query) {
    return problem(
      400,
      "Invalid request",
      "The 'query' parameter is required.",
    );
  }

  //validate page number
  if (
    !VALID_NUMBER_REGEX.test(pageNumber) ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 500
  ) {
    return problem(
      400,
      "Invalid request",
      "The page number should be an integer from 1 to 500.",
    );
  }

  //simulate backend failure
  if (query === "error") {
    return problem(
      503,
      "Service unavailable",
      `The ${serviceName} service is temporarily unavailable.`,
    );
  }

  //simulate slow backend response
  if (query === "slow") {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 3000);
    });
  }

  //search fixtures
  let filteredItems: T[];

  if (query === "slow") {
    filteredItems = items;
  } else if (query === "noresults") {
    filteredItems = [];
  } else {
    filteredItems = items.filter((item) =>
      getTitle(item).toLowerCase().includes(query),
    );
  }

  //pagination
  const totalResults = filteredItems.length;
  const totalPages = Math.ceil(totalResults / PAGE_SIZE);

  const startIndex = (page - 1) * PAGE_SIZE;

  return NextResponse.json({
    page,
    totalPages,
    totalResults,
    results: filteredItems.slice(startIndex, startIndex + PAGE_SIZE),
  });
}
