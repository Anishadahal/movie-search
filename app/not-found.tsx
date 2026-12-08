import type { Metadata } from "next";
import { MediaNotFound } from "~/components/MediaDetails";

export const metadata: Metadata = {
  title: "Page not found | Movie Search Case",
};

export default function NotFound() {
  return (
    <MediaNotFound
      title="Page not found"
      itemName="page"
      backLabel="Back to home"
    />
  );
}
