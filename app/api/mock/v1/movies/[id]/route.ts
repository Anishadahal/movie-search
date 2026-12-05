import { NextResponse } from "next/server";

import { movies } from "~/app/mocks/fixtures";
import { getDetailFields } from "~/app/mocks/fixtures/movieDetails";
import { parseMovieId } from "~/app/mocks/movieId";
import { problem } from "~/app/mocks/problem";
import type { MovieDetails } from "~/types/movie";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseMovieId((await params).id);

  if (id === null) {
    return problem(
      400,
      "Invalid Request",
      "The movie id must be a positive integer.",
    );
  }

  const movie = movies.find((movie) => movie.id === id);

  if (!movie) {
    return problem(404, "Not Found", `No movie exists with id ${id}.`);
  }

  const response: MovieDetails = { ...movie, ...getDetailFields(id) };

  return NextResponse.json(response);
}
