import type { Metadata } from "next";
import { MediaDetails } from "~/components/MediaDetails";
import { getTvDetails, getTvVideos } from "~/lib/api";
import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";
import { loadOrNotFound, loadVideos } from "~/lib/loadDetails";
import { parseId, pickTrailer } from "~/lib/media";
import type { TvShowDetails } from "~/types/tv";

interface TvShowPageProps {
  params: Promise<{ id: string }>;
}

async function getShowId(params: TvShowPageProps["params"]) {
  return TV_PROTOTYPE_ENABLED ? parseId((await params).id) : null;
}

export async function generateMetadata({
  params,
}: TvShowPageProps): Promise<Metadata> {
  const show = await loadOrNotFound(await getShowId(params), getTvDetails);

  return { title: `${show.name} | Movie Search Case` };
}

export default async function TvShowPage({ params }: TvShowPageProps) {
  const id = await getShowId(params);

  const [show, videos] = await Promise.all([
    loadOrNotFound(id, getTvDetails),
    loadVideos(id, getTvVideos),
  ]);

  return (
    <MediaDetails
      title={show.name}
      tagline={show.tagline}
      meta={[
        { label: "Years aired", value: formatYears(show) },
        { label: "Seasons", value: plural(show.numberOfSeasons, "season") },
        { label: "Episodes", value: plural(show.numberOfEpisodes, "episode") },
      ]}
      voteAverage={show.voteAverage}
      genres={show.genres}
      overview={show.overview}
      posterPath={show.posterPath}
      trailer={pickTrailer(videos)}
      backLabel="Back to TV shows"
    />
  );
}

function formatYears(show: TvShowDetails): string | null {
  const firstYear = show.firstAirDate?.slice(0, 4) ?? null;
  const lastYear = show.lastAirDate?.slice(0, 4) ?? null;

  return firstYear && lastYear && lastYear !== firstYear
    ? `${firstYear}–${lastYear}`
    : firstYear;
}

function plural(count: number | null, word: string): string | null {
  if (!count) {
    return null;
  }

  return `${count} ${count === 1 ? word : `${word}s`}`;
}
