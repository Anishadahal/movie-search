import type { Metadata } from "next";
import { MediaNotFound } from "~/components/MediaDetails";
import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";

export const metadata: Metadata = {
  title: TV_PROTOTYPE_ENABLED
    ? "TV show not found | Movie Search Case"
    : "Page not found | Movie Search Case",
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
