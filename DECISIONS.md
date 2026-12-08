# Technical decisions

This document explains how I approached the assessment, the main decisions and their trade-offs, the assumptions I made, the accessibility work, the limitations, and how I used AI.
Setup, the mock trigger values and the rendering strategy are in the [README submission notes](README.md#submission-notes).

## 1. Approach

I worked in the README's priority order and finished each level before starting the next:

1. **P0:** the mock API, then `searchMovies` and search, then pagination.
2. **P1:** loading, empty and error states, then accessibility.
3. **P2:** the detail page and the trailer, with both endpoints in the mock.
4. **P3:** caching, then TV search as a prototype.
5. **Clean-up:** shared components for the code that movies and TV had in common, then the documentation.

Two rules guided the work:

- **Stay inside the brief until it is done.** I did not add enhancements while required work was open.
- **Keep the base UI.** The visible design of the base repo stays the same. New UI (the detail page, the TV prototype) reuses its components and Tailwind tokens.

After each step I ran `pnpm lint`, `pnpm typecheck` and `pnpm test`, and checked the change in the browser, including with the keyboard and VoiceOver for accessibility work.

## 2. Key decisions

### 2.1 The URL holds the search state

`query`, `page` and (for the TV prototype) `type` live in the URL, not in client state.

- **Why:** search results can be shared, bookmarked and refreshed, and the Back button works without extra code. The page can read everything it needs on the server.
- **Trade-off:** every search or page change is a navigation. That is fine here, because the server renders the results anyway.
- **Details:** a `page` outside 1–500 in the URL (for example `page=0` or `page=abc`) redirects to page 1, so the URL always matches the page shown. A page above the last page redirects to the last page.
- **Clearing** the search box (×, Esc or deleting the text) updates the URL straight away and shows the trending list, without pressing Search.
- **While the next page loads,** the search form is locked and the results are dimmed, so the click shows at once and nothing typed is lost on a slow network.

### 2.2 Server components by default

The home page, search results, trending list, pagination and detail pages are server components. Only these small components run in the browser:

| Client component | Why it needs the browser                                                                                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `SearchBar`      | It holds the input value and navigates with the router.                                                          |
| `FocusHeading`   | It moves keyboard focus to the new heading after a page change.                                                  |
| `BackLink`       | The detail page's back link goes back in history to the search results, or home if the page was opened directly. |
| `app/error.tsx`  | Next.js requires error boundaries to be client components.                                                       |

- **Why:** the HTML arrives with the data in it, API calls stay on the server (`lib/api.ts` is `server-only`), and less JavaScript is sent to the browser.
- **Posters:** only the first card's poster loads straight away with high priority, because it is usually the largest image when the page opens (LCP). The others load lazily as they scroll into view.
- **Trade-off:** focus management needs a small client component, because the server cannot move focus.

### 2.3 Loading and error states follow the trending section

The README asks for search states "the same way as the trending section".

- **Loading:** search results are wrapped in `<Suspense>` with the same `MovieGridSkeleton` that `app/loading.tsx` uses. The Suspense `key` includes the query and page, so the skeleton shows again for every new search or page.
- **Errors:** API errors reach `app/error.tsx`. Its "Try again" button calls `retry()`, which fetches the data again from the server. The base repo used `reset()`, which only re-renders and would show the same error again.
- **Empty:** `TrendingGrid` shows "No movies match that search." when there are no results.

### 2.4 The mock is fully separate from the app

- Route handlers under `app/api/mock/v1/`, as the README suggests. No new tools.
- Fixtures and helpers under `app/mocks/`.
- **No app code imports from the mock.** The app only knows `NEXT_PUBLIC_API_BASE_URL`. A review found one place where `lib/` imported a regex from the mock, so it moved into `lib/constants.ts`. The mock and the app each keep their own one-line copy, so neither depends on the other.
- Errors use the contract's `application/problem+json` shape through one `problem()` helper.
- The movie and TV search mocks share one `searchFixtures()` helper, so validation, trigger queries and paging behave the same.

### 2.5 Detail page

- `/movies/[id]` fetches the details and the videos **in parallel**.
- An invalid id or a `404` from the details request shows `not-found.tsx`. Other errors show the error page.
- **A bug found during browser testing:** for an unknown id, both requests return `404`. Whichever failed first decided the page, so the same URL sometimes showed "Something went wrong" instead of "Movie not found". Now a `404` from the videos request counts as "no videos", and only the details request decides that the movie is missing.
- **Trailer:** `pickTrailer()` keeps only videos where `site` is exactly `"YouTube"`, as the contract says, prefers `type: "Trailer"`, and otherwise takes the first YouTube video. The mock includes a Vimeo video for movie `268` to test this.
- The page title is set with `generateMetadata` (for example "Batman | Movie Search Case"), so screen readers announce the new page.

### 2.6 Caching (P3)

| Request            | Cache             | Reason                                              |
| ------------------ | ----------------- | --------------------------------------------------- |
| Trending           | none (`no-store`) | Unchanged from the base repo.                       |
| Search             | 60 seconds        | Popular searches repeat, and results change slowly. |
| Details and videos | 1 hour            | A movie's details rarely change.                    |

- Next.js only caches successful (`200`) responses, so error responses are never cached.
- **I removed** `export const dynamic = "force-dynamic"` **from** `app/page.tsx`**.** It forces every request on the page to skip the cache, so search caching could not work. The page still renders on each request because it reads the URL's search parameters, and `pnpm build` still works with the API down, which was the reason given for the setting.
- **Trade-off:** a repeated `slow` search within 60 seconds is served from the cache, so the loading state is not shown the second time. I documented this instead of special-casing the trigger words. Giving `slow` and `error` their own cache rule would mean the app code knows the mock's trigger values, which the README forbids.

### 2.7 Debouncing was skipped

Search runs when the user submits, not on every keystroke, so there is nothing to debounce.
Search-as-you-type would change the base UI, send a server request for each pause in typing, and need extra screen-reader announcements for results that keep changing.

### 2.8 TV search: a prototype behind a flag, plus a backend spec

The contract has no TV endpoints, and the README says not to change it and that only the base URL may change for the real backend.
A TV feature that is always on would break against the real API.

- The TV prototype works against the mock only, behind `NEXT_PUBLIC_ENABLE_TV_PROTOTYPE`, which is **off by default**.
- With the flag off, the app uses only the movie contract and the UI is the same as the base repo. `app/tv/layout.tsx` makes every `/tv/...` URL show the app's "Page not found" page.
- [docs/TV_API_PROPOSAL.md](docs/TV_API_PROPOSAL.md) is a requirements spec for the backend: shapes, TMDB field mapping, errors, acceptance criteria and open questions. When the backend ships it, switching the flag on is the only frontend change.
- **The type choice is a native** `<select>`. It gets keyboard and screen-reader support from the browser.
- `type=tv` is added to the URL only when TV is chosen. Movies stay the default, so existing URLs keep their meaning.
- Changing the type filters straight away, without pressing Search. Clearing a TV search keeps `type=tv`.
- With TV chosen and no search, the home page shows trending TV (`GET /tv/trending`, also in the spec), so the list matches the choice.

### 2.9 Shared components for movies and TV

After the TV prototype, movies and TV had about 220 duplicated lines. I moved the common parts into shared pieces:

| Shared piece                                            | Used by                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| `MediaDetails`, `MediaDetailsSkeleton`, `MediaNotFound` | Both detail routes, their `loading.tsx` and `not-found.tsx` |
| `lib/loadDetails.ts` (`loadOrNotFound`, `loadVideos`)   | Both detail pages                                           |
| `ResultsSection`                                        | Movie and TV search results                                 |
| `Rating`                                                | `MovieCard` and the detail layout                           |
| `searchFixtures()`                                      | Movie and TV search mocks                                   |

Removing the TV prototype means deleting the TV routes, `TvSearchResults`, the TV mock, `types/tv.ts` and the flag, plus the TV parts of `lib/api.ts`, `lib/media.ts`, `TrendingResults` and the `SearchBar` dropdown.

## 3. Assumptions

- `GET /movies/{id}/videos` **returns** `404` **for an unknown movie**, the same as `GET /movies/{id}`. The contract only defines the `404` for the details endpoint.
- **A** `page` **above** `totalPages` **returns** `200` **with empty** `results`**.** The contract does not say. The frontend redirects to the last page in that case.
- **The real backend serves the same contract** at the base URL `http://localhost:5080/api/v1`, as the README says.
- **Missing values are** `null`**, not empty strings**, as the contract's `| null` fields say.
- **The mock data is test data.** Only movie `268` has real data. The Batman (`100005`) has its real runtime, tagline and genres. The other movies have placeholder details and reuse placeholder trailers.

## 4. Accessibility

| Area                      | What was done                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search form               | `role="search"` with a label, and a label on the input. The input is `type="search"`, so Esc clears it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Focus after a page change | Focus moves to the new heading after a search, a page change, opening a movie, an error or a not-found page, so keyboard and screen-reader users land on the new content. It only moves when focus was lost (on the page body), so it never takes focus from another element, and only after the user has clicked or pressed a key, never on a fresh page load.                                                                                                                                                                                                            |
| Focus after clearing      | Clearing the search returns to the trending list with focus back in the search box.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Pagination                | The links are read as "Previous page" and "Next page".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Results count             | The heading's accessible name includes the count, for example "Search results for "batman", 51 results found". The visible count is hidden from screen readers, so it is not read twice.                                                                                                                                                                                                                                                                                                                                                                                   |
| Visible focus             | Every link, button, the dropdown and each movie card has a visible focus ring in the brand colour. The card shows the ring around the whole card when its link has keyboard focus.                                                                                                                                                                                                                                                                                                                                                                                         |
| Movie cards               | The title is the link, stretched over the whole card, so each card is one tab stop. The link is read with the year and rating ("Batman, Release year 1989, Rating 7.2 out of 10"); the visible copies are hidden from screen readers so nothing is read twice.                                                                                                                                                                                                                                                                                                             |
| Posters and ratings       | Posters have alt text ("Poster for Batman"). A missing poster is read as "No poster available for Batman". The rating is read as "Rating 7.2 out of 10" instead of "star 7.2", with the same wording on cards and detail pages.                                                                                                                                                                                                                                                                                                                                            |
| Loading                   | Skeletons have `role="status"` with "Loading…" text for screen readers, and animate only when the user allows motion (`motion-safe`). While the next page loads, screen readers hear "Loading results...".                                                                                                                                                                                                                                                                                                                                                                 |
| Detail page               | The page title changes per movie, and the not-found and error pages have their own titles ("Movie not found", "Something went wrong"). The facts are a description list with hidden labels ("Release year 1989, Runtime 2 hours 6 minutes"; "2h 6m" is only the visible text), genres are a labelled list, and the trailer iframe has a title. "Back to movies" goes back to the search results, with the same query, page and scroll position. If the movie was opened directly (new tab, pasted URL, a link from another site), it goes home instead of leaving the app. |

Lessons from testing with VoiceOver, which shaped the code:

- A heading built from several JSX text pieces was read as "3 items". One template string fixes it.
- `aria-describedby` on the heading was not read by VoiceOver, so the count went into the heading's `aria-label` instead.
- A `<section>` labelled by the heading made VoiceOver read the heading twice, so the search results section has no label.

## 5. Limitations

- **Tests do not cover everything.** The tests cover the search and trending mock routes, the problem+json helper, `MovieCard`, `Pagination` and `SearchBar`. The detail pages, the details and videos mocks, the TV prototype and the focus handling were checked manually in the browser, not with automated tests.
- **Placeholder data.** Most movie details and all trailers except movie `268`'s are placeholders.
- **The** `slow` **trigger and the cache.** A repeated `slow` search within 60 seconds does not show the loading state (see 2.6).
- **The TV prototype only works against the mock** until the backend implements the spec.
- **Screen-reader testing** was done with VoiceOver only.
- **`pnpm format` reports `README.md`.** The base repo's README already failed this check, and I left the assignment text unformatted.

## 6. Deviations from the brief

| Deviation                                                                                                                      | Why                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `force-dynamic` removed from `app/page.tsx`                                                                                    | Needed for P3 caching. The reason it was there (builds without the API) still holds without it. See 2.6. |
| `app/error.tsx` uses `retry()` instead of `reset()`                                                                            | So "Try again" actually fetches again. See 2.3.                                                          |
| TV search is behind a flag instead of always on                                                                                | So the contract and the "only change the base URL" rule still hold. See 2.8.                             |
| Debouncing not implemented                                                                                                     | Search is submit-based. See 2.7.                                                                         |
| Small additions to base components (`MovieCard` link and focus ring, `TrendingGrid` and `Pagination` props, `SearchBar` focus) | Needed for the detail page, accessibility and the TV prototype. The visible design is unchanged.         |

The API contract itself was not changed.
The mock's `400` error title was changed from "Invalid Request" to "Invalid request" to match the contract example exactly.

## 7. AI usage

I used Claude Code for understanding the requirements, planning, debugging, assisted coding, reviewing and documentation. The scope, priorities and design decisions were mine. I reviewed and tested all of Claude Code's work before committing it.
