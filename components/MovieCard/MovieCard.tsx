import Image from "next/image";
import Link from "next/link";
import { tv } from "tailwind-variants";
import { Rating } from "~/components/Rating";
import { RATING_LABEL, RELEASE_YEAR_LABEL, ratingText } from "~/lib/media";
import type { Movie } from "~/types/movie";

const card = tv({
  slots: {
    base: "group relative overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:bg-surface-hover has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-brand-500",
    posterWrapper: "relative aspect-[2/3] w-full bg-surface",
    body: "flex flex-col gap-1 p-3",
    title: "line-clamp-1 text-sm font-medium text-foreground",
    meta: "flex items-center gap-2 text-xs text-muted",
    link: "after:absolute after:inset-0 focus-visible:outline-none",
  },
});

const { base, posterWrapper, body, title, meta, link } = card();

export interface MovieCardProps {
  movie: Movie;
  hrefPrefix?: string;
  yearLabel?: string;
  priority?: boolean;
}

export function MovieCard({
  movie,
  hrefPrefix = "/movies",
  yearLabel = RELEASE_YEAR_LABEL,
  priority = false,
}: MovieCardProps) {
  const year = movie.releaseDate ? movie.releaseDate.slice(0, 4) : null;
  // Read with the title when the link gets focus, because the visible year and
  // rating are outside the link.
  const linkDetails = `${year ? `, ${yearLabel} ${year}` : ""}, ${RATING_LABEL} ${ratingText(movie.voteAverage)}`;

  return (
    <article className={base()}>
      <div className={posterWrapper()}>
        {movie.posterPath ? (
          <Image
            src={`https://image.tmdb.org/t/p/w342${movie.posterPath}`}
            alt={`Poster for ${movie.title}`}
            fill
            sizes="(min-width: 1024px) 200px, 45vw"
            className="object-cover"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        ) : (
          <div
            role="img"
            aria-label={`No poster available for ${movie.title}`}
            className="flex h-full items-center justify-center text-xs text-muted"
          >
            <span aria-hidden="true">No poster</span>
          </div>
        )}
      </div>
      <div className={body()}>
        <h3 className={title()}>
          <Link href={`${hrefPrefix}/${movie.id}`} className={link()}>
            {movie.title}
            <span className="sr-only">{linkDetails}</span>
          </Link>
        </h3>
        <div aria-hidden="true" className={meta()}>
          {year && <span>{year}</span>}
          <Rating value={movie.voteAverage} />
        </div>
      </div>
    </article>
  );
}
