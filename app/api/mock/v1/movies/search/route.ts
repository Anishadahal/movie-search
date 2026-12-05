import { movies } from "~/app/mocks/fixtures";
import { searchFixtures } from "~/app/mocks/search";

export function GET(request: Request) {
  return searchFixtures({
    request,
    items: movies,
    getTitle: (movie) => movie.title,
    serviceName: "movie",
  });
}
