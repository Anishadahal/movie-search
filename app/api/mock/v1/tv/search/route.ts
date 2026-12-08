import { tvShows } from "~/app/mocks/fixtures/tvShows";
import { searchFixtures } from "~/app/mocks/search";

export function GET(request: Request) {
  return searchFixtures({
    request,
    items: tvShows,
    getTitle: (show) => show.name,
    serviceName: "TV",
  });
}
