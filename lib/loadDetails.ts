import "server-only";

import { notFound } from "next/navigation";

import { ApiError } from "~/lib/api";
import type { Video } from "~/types/movie";

// Loads a movie or TV show, and shows the not-found page for an invalid id or
// a 404 from the API. Other errors go to the error page.
export async function loadOrNotFound<T>(
  id: number | null,
  fetchDetails: (id: number) => Promise<T>,
): Promise<T> {
  if (id === null) {
    notFound();
  }

  try {
    return await fetchDetails(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

// The videos request runs at the same time as the details request. For an
// unknown id both return 404, so a 404 here is ignored and loadOrNotFound
// shows the not-found page.
export async function loadVideos(
  id: number | null,
  fetchVideos: (id: number) => Promise<Video[]>,
): Promise<Video[]> {
  if (id === null) {
    return [];
  }

  try {
    return await fetchVideos(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }

    throw error;
  }
}
