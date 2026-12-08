import Image from "next/image";
import { BackLink } from "~/components/BackLink";
import { FocusHeading } from "~/components/FocusHeading";
import { Rating } from "~/components/Rating";
import { RATING_LABEL } from "~/lib/media";
import type { Video } from "~/types/movie";

interface MediaDetailsProps {
  title: string;
  tagline: string | null;
  meta: { label: string; value: string | null; spokenValue?: string | null }[];
  voteAverage: number;
  genres: string[];
  overview: string | null;
  posterPath: string | null;
  trailer: Video | null;
  backLabel: string;
}

// Shared layout for the movie and TV detail pages.
export function MediaDetails({
  title,
  tagline,
  meta,
  voteAverage,
  genres,
  overview,
  posterPath,
  trailer,
  backLabel,
}: MediaDetailsProps) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <BackLink className="self-start rounded-md text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
        <span aria-hidden="true">← </span>
        {backLabel}
      </BackLink>

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="relative aspect-2/3 w-48 shrink-0 overflow-hidden rounded-lg border border-border bg-surface md:w-60">
          {posterPath ? (
            <Image
              src={`https://image.tmdb.org/t/p/w342${posterPath}`}
              alt={`Poster for ${title}`}
              fill
              sizes="(min-width: 768px) 240px, 192px"
              className="object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label={`No poster available for ${title}`}
              className="flex h-full items-center justify-center text-xs text-muted"
            >
              <span aria-hidden="true">No poster</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <FocusHeading
              as="h1"
              className="text-2xl font-semibold text-foreground"
            >
              {title}
            </FocusHeading>

            {tagline && (
              <p aria-label={tagline} className="text-sm text-muted italic">
                {tagline}
              </p>
            )}
          </div>

          <dl className="flex flex-wrap items-center gap-3 text-sm text-muted">
            {meta.map(
              ({ label, value, spokenValue }) =>
                value && (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    {spokenValue ? (
                      <dd>
                        <span aria-hidden="true">{value}</span>
                        <span className="sr-only">{spokenValue}</span>
                      </dd>
                    ) : (
                      <dd>{value}</dd>
                    )}
                  </div>
                ),
            )}
            <div>
              <dt className="sr-only">{RATING_LABEL}</dt>
              <dd>
                <Rating value={voteAverage} />
              </dd>
            </div>
          </dl>

          {genres.length > 0 && (
            <ul aria-label="Genres" className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <li
                  key={genre}
                  aria-label={genre}
                  className="rounded-full border border-border px-3 py-1 text-xs text-foreground"
                >
                  {genre}
                </li>
              ))}
            </ul>
          )}

          <p
            aria-label={overview ?? "No overview available."}
            className="max-w-prose text-sm text-foreground"
          >
            {overview ?? "No overview available."}
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium text-foreground">Trailer</h2>

        {trailer ? (
          <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-surface">
            <iframe
              src={`https://www.youtube.com/embed/${trailer.key}`}
              title={`${title}: ${trailer.name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
              className="h-full w-full"
            />
          </div>
        ) : (
          <p aria-label="No trailer available" className="text-sm text-muted">
            No trailer available.
          </p>
        )}
      </section>
    </main>
  );
}
