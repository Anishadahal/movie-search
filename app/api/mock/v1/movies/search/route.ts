import { problem } from "~/app/mocks/problem";
import movies from "~/app/mocks/fixtures/movies.json";
import type { Movie } from "~/types/movie";
import { NextResponse } from "next/server";

const validNumberRegex = /^\d+$/;
const PAGE_SIZE = 5;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() ?? "").toLowerCase();
  const pageNumber = searchParams.get("page") ?? "1";

  const page = Number(pageNumber);

  console.log({
    query,
    page,
    isInteger: Number.isInteger(page),
    isValidPageNumber:
      validNumberRegex.test(pageNumber) ||
      !Number.isInteger(page) ||
      page < 1 ||
      page > 500,
  });

  //validate search query
  if (!query) {
    return problem(
      400,
      "Invalid Request",
      "The 'query' parameter is required.",
    );
  }

  //validate page number
  if (
    !validNumberRegex.test(pageNumber) ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 500
  ) {
    return problem(
      400,
      "Invalid Request",
      "The page number should be an integer from 1 to 500.",
    );
  }

  //simulate backend failure
  if (query === "error") {
    return problem(
      503,
      "Service unavailable",
      "The movie service is temporarily unavailable.",
    );
  }

  //simulate slow backend response
  if (query === "slow") {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 3000);
    });
  }

  //search movie fixtures
  let filteredMovies: Movie[];

  if (query === "slow") {
    filteredMovies = movies;
  } else if (query === "noresults") {
    filteredMovies = [];
  } else {
    filteredMovies = movies.filter((movie) =>
      movie.title.toLowerCase().includes(query),
    );
  }

  //pagination
  const totalResults = filteredMovies.length;
  const totalPages = Math.ceil(totalResults / PAGE_SIZE);

  const startIndex = (page - 1) * PAGE_SIZE;

  const results = filteredMovies.slice(startIndex, startIndex + PAGE_SIZE);
  const response = {
    page,
    totalPages,
    totalResults,
    results,
  };
  return NextResponse.json(response);
}
