import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, getMovieDetails, getMovieVideos } from "~/lib/api";
import { formatRuntime, parseMovieId, pickTrailer } from "~/lib/movie";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

async function loadMovie(id: number | null) {
  if (id === null) {
    notFound();
  }

  try {
    return await getMovieDetails(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

// The videos request runs at the same time as the details request. For an
// unknown id both return 404, so a 404 here is ignored and loadMovie shows the
// not-found page.
async function loadVideos(id: number | null) {
  if (id === null) {
    return [];
  }

  try {
    return await getMovieVideos(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return [];
    }

    throw error;
  }
}

export async function generateMetadata({
  params,
}: MoviePageProps): Promise<Metadata> {
  const movie = await loadMovie(parseMovieId((await params).id));

  return { title: `${movie.title} | Movie Search Case` };
}

export default async function MoviePage({ params }: MoviePageProps) {
  const id = parseMovieId((await params).id);

  const [movie, videos] = await Promise.all([loadMovie(id), loadVideos(id)]);

  const year = movie.releaseDate?.slice(0, 4) ?? null;
  const runtime = formatRuntime(movie.runtime);
  const rating = movie.voteAverage.toFixed(1);
  const trailer = pickTrailer(videos);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <Link
        href="/"
        className="self-start rounded-md text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <span aria-hidden="true">← </span>Back to movies
      </Link>

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="relative aspect-2/3 w-48 shrink-0 overflow-hidden rounded-lg border border-border bg-surface md:w-60">
          {movie.posterPath ? (
            <Image
              src={`https://image.tmdb.org/t/p/w342${movie.posterPath}`}
              alt=""
              fill
              sizes="(min-width: 768px) 240px, 192px"
              className="object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full items-center justify-center text-xs text-muted"
            >
              No poster
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-foreground">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-sm text-muted italic">{movie.tagline}</p>
            )}
          </div>

          <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
            {year && <span>{year}</span>}
            {runtime && <span>{runtime}</span>}
            <span>
              <span aria-hidden="true">★ {rating}</span>
              <span className="sr-only">Rated {rating} out of 10</span>
            </span>
          </p>

          {movie.genres.length > 0 && (
            <ul aria-label="Genres" className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <li
                  key={genre}
                  className="rounded-full border border-border px-3 py-1 text-xs text-foreground"
                >
                  {genre}
                </li>
              ))}
            </ul>
          )}

          <p className="max-w-prose text-sm text-foreground">
            {movie.overview ?? "No overview available."}
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium text-foreground">Trailer</h2>

        {trailer ? (
          <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-surface">
            <iframe
              src={`https://www.youtube.com/embed/${trailer.key}`}
              title={`${movie.title}: ${trailer.name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
              className="h-full w-full"
            />
          </div>
        ) : (
          <p className="text-sm text-muted">No trailer available.</p>
        )}
      </section>
    </main>
  );
}
