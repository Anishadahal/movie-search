import { MediaNotFound } from "~/components/MediaDetails";

export default function MovieNotFound() {
  return (
    <MediaNotFound
      title="Movie not found"
      itemName="movie"
      backLabel="Back to movies"
    />
  );
}
