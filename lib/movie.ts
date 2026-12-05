import { VALID_NUMBER_REGEX } from "~/app/mocks/search";
import type { Video } from "~/types/movie";

export function parseMovieId(rawId: string): number | null {
  if (!VALID_NUMBER_REGEX.test(rawId)) {
    return null;
  }

  const id = Number(rawId);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function pickTrailer(videos: Video[]): Video | null {
  const youTubeVideos = videos.filter((video) => video.site === "YouTube");

  return (
    youTubeVideos.find((video) => video.type === "Trailer") ??
    youTubeVideos[0] ??
    null
  );
}

// Format runtime in minutes, e.g. 126 => 2h 6m
export function formatRuntime(minutes: number | null): string | null {
  if (minutes === null || minutes <= 0) {
    return null;
  }

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) {
    return `${rest}m`;
  }

  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}
