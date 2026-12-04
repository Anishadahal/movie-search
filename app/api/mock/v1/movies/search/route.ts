import { problem } from "~/app/mocks/problem";
import { movies } from "~/app/mocks/fixtures";
import type { Movie, MovieSearchResponse } from "~/types/movie";
import { NextResponse } from "next/server";
import { PAGE_SIZE, VALID_NUMBER_REGEX } from "~/app/mocks/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() ?? "").toLowerCase();
  const pageNumber = searchParams.get("page") ?? "1";

  const page = Number(pageNumber);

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
    !VALID_NUMBER_REGEX.test(pageNumber) ||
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
  const response: MovieSearchResponse = {
    page,
    totalPages,
    totalResults,
    results,
  };

  return NextResponse.json(response);
}
