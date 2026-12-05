import { NextResponse } from "next/server";

import { movies } from "~/app/mocks/fixtures";
import { getVideos } from "~/app/mocks/fixtures/videos";
import { parseMovieId } from "~/app/mocks/movieId";
import { problem } from "~/app/mocks/problem";
import type { Video } from "~/types/movie";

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

  if (!movies.some((movie) => movie.id === id)) {
    return problem(404, "Not Found", `No movie exists with id ${id}.`);
  }

  const response: Video[] = getVideos(id);

  return NextResponse.json(response);
}
