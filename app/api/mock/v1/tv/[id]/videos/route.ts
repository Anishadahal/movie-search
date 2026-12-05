import { NextResponse } from "next/server";

import { getTvShowDetails, getTvVideos } from "~/app/mocks/fixtures/tvShows";
import { parseMovieId } from "~/app/mocks/movieId";
import { problem } from "~/app/mocks/problem";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseMovieId((await params).id);

  if (id === null) {
    return problem(
      400,
      "Invalid Request",
      "The TV show id must be a positive integer.",
    );
  }

  if (!getTvShowDetails(id)) {
    return problem(404, "Not Found", `No TV show exists with id ${id}.`);
  }

  return NextResponse.json(getTvVideos(id));
}
