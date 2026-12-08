import type { Metadata } from "next";

import { MediaNotFound } from "~/components/MediaDetails";

export const metadata: Metadata = {
  title: "Movie not found | Movie Search Case",
};

export default function MovieNotFound() {
  return (
    <MediaNotFound
      title="Movie not found"
      itemName="movie"
      backLabel="Back to movies"
    />
  );
}
