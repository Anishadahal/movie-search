import type { Metadata } from "next";

import { MediaNotFound } from "~/components/MediaDetails";

export const metadata: Metadata = {
  title: "TV show not found | Movie Search Case",
};

export default function TvShowNotFound() {
  return (
    <MediaNotFound
      title="TV show not found"
      itemName="TV show"
      backLabel="Back to TV shows"
    />
  );
}
