import type { Video } from "~/types/movie";
import baseMovies from "./movies.json";

export const MOCK_TRAILER_KEY = "dgC9Q0uhX70";
const MOCK_TRAILER_KEY_FOR_BASE_MOVIES = "Wb8Tq_HD4E8";

const videosById: Record<number, Video[]> = {
  268: [
    {
      key: MOCK_TRAILER_KEY,
      name: "Official Trailer",
      site: "YouTube",
      type: "Trailer",
    },
    {
      key: "12345678",
      name: "Behind the Scenes",
      site: "Vimeo",
      type: "BTS",
    },
  ],
  100049: [
    {
      key: MOCK_TRAILER_KEY,
      name: "Official Trailer",
      site: "YouTube",
      type: "Trailer",
    },
    {
      key: "12345678",
      name: "Behind the Scenes",
      site: "Vimeo",
      type: "BTS",
    },
  ],
};

const baseMovieIds = new Set(baseMovies.map((movie) => movie.id));

export function getVideos(id: number): Video[] {
  if (videosById[id]) {
    return videosById[id];
  }

  if (!baseMovieIds.has(id)) {
    return [];
  }

  return [
    {
      key: MOCK_TRAILER_KEY_FOR_BASE_MOVIES,
      name: "Official Trailer",
      site: "YouTube",
      type: "Trailer",
    },
  ];
}
