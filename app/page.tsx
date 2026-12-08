import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MovieGridSkeleton } from "~/components/MovieGridSkeleton";
import { SearchBar } from "~/components/SearchBar";
import { SearchResults } from "~/components/SearchResults";
import { TrendingResults } from "~/components/TrendingResults";
import { TvSearchResults } from "~/components/TvSearchResults";
import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";

interface HomePageParams {
  searchParams: Promise<{
    query?: string | string[];
    page?: string | string[];
    type?: string | string[];
  }>;
}

export default async function HomePage({ searchParams }: HomePageParams) {
  const params = await searchParams;

  const query = typeof params.query === "string" ? params.query.trim() : "";

  const requestedPage =
    typeof params.page === "string" ? Number(params.page) : 1;

  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 500
      ? requestedPage
      : 1;

  // TV search is a prototype behind a feature flag (docs/TV_API_PROPOSAL.md).
  const type = TV_PROTOTYPE_ENABLED && params.type === "tv" ? "tv" : "movie";

  // An invalid page in the URL (0, abc, above 500) shows page 1, so the URL is
  // corrected to match what is on screen.
  if (query && params.page !== undefined && params.page !== String(page)) {
    const redirectParams = new URLSearchParams({
      query,
      page: String(page),
      ...(type === "tv" && { type }),
    });

    redirect(`/?${redirectParams.toString()}`);
  }

  return (
    <main className="group mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-foreground">
          Movie Search Case
        </h1>

        <SearchBar key={query} defaultQuery={query} defaultType={type} />
      </header>

      <div className="transition-opacity group-has-[form[aria-busy=true]]:opacity-40">
        {query ? (
          <Suspense
            key={`${type}-${query}-${page}`}
            fallback={<MovieGridSkeleton />}
          >
            {type === "tv" ? (
              <TvSearchResults query={query} page={page} />
            ) : (
              <SearchResults query={query} page={page} />
            )}
          </Suspense>
        ) : (
          <Suspense key={type} fallback={<MovieGridSkeleton />}>
            <TrendingResults type={type} />
          </Suspense>
        )}
      </div>
    </main>
  );
}
