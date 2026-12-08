import type { Metadata } from "next";
import { MediaDetails } from "~/components/MediaDetails";
import { getMovieDetails, getMovieVideos } from "~/lib/api";
import { loadOrNotFound, loadVideos } from "~/lib/loadDetails";
import {
  RELEASE_YEAR_LABEL,
  formatRuntime,
  formatRuntimeSpoken,
  parseId,
  pickTrailer,
} from "~/lib/media";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const id = parseId((await params).id);
  const movie = await loadOrNotFound(id, getMovieDetails);

  return { title: `${movie.title} | Movie Search Case` };
}

export default async function MoviePage({ params }: MoviePageProps) {
  const id = parseId((await params).id);

  const [movie, videos] = await Promise.all([
    loadOrNotFound(id, getMovieDetails),
    loadVideos(id, getMovieVideos),
  ]);

  return (
    <MediaDetails
      title={movie.title}
      tagline={movie.tagline}
      meta={[
        {
          label: RELEASE_YEAR_LABEL,
          value: movie.releaseDate?.slice(0, 4) ?? null,
        },
        {
          label: "Runtime",
          value: formatRuntime(movie.runtime),
          spokenValue: formatRuntimeSpoken(movie.runtime),
        },
      ]}
      voteAverage={movie.voteAverage}
      genres={movie.genres}
      overview={movie.overview}
      posterPath={movie.posterPath}
      trailer={pickTrailer(videos)}
      backLabel="Back to movies"
    />
  );
}
