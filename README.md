# Movie Search — Frontend (Next.js)

## Submission notes

These notes cover setup, the mock API and its trigger values, the rendering strategy, and what was prioritised or skipped.
The original assignment follows below them, unchanged.
The reasoning behind the main decisions, the assumptions, limitations and AI usage are in [DECISIONS.md](DECISIONS.md).

### Setup and run

You need Node 22+ and [pnpm](https://pnpm.io/installation).

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

The app runs at `http://localhost:3000`.
`.env.example` already points at the mock API (`http://localhost:3000/api/mock/v1`).
To use the real backend, change only `NEXT_PUBLIC_API_BASE_URL`, for example to `http://localhost:5080/api/v1`.

Checks:

```bash
pnpm lint && pnpm typecheck && pnpm test
pnpm build
```

The tests cover the search and trending mock routes, the problem+json helper, `MovieCard`, `Pagination` and `SearchBar`.
The detail pages, the movie details and videos mocks, and the TV prototype have no automated tests. They were checked manually in the browser.

### What was built

| Priority | Task | Status |
|---|---|---|
| P0 | Mock API (route handlers under `app/api/mock/v1/`) | Done |
| P0 | `searchMovies(query, page)` in `lib/api.ts`, wired to the search bar | Done |
| P0 | Pagination (Previous / Next with "Page X of Y") | Done |
| P1 | Loading, empty and error states for search | Done |
| P1 | Accessibility (keyboard, screen reader, labels, visible focus) | Done |
| P2 | Movie detail page at `/movies/[id]` with the YouTube trailer | Done |
| P2 | `GET /movies/{id}` and `GET /movies/{id}/videos` in the mock | Done |
| P3 | Caching with revalidation | Done |
| P3 | Debounced search | Skipped (see below) |
| P3 | TV/series search | Prototype behind a feature flag, off by default (see below) |

### What was prioritised and what was skipped

I followed the README order: P0, then P1, then P2, then P3.

- **Pagination** uses Previous / Next links, not page numbers or infinite scroll.
The URL (`?query=…&page=…`) holds the search state, so links, the Back button and refresh all work.
- **Debouncing was skipped.** Search runs when the user presses Enter or clicks Search, not on every keystroke, so there is nothing to debounce.
Adding search-as-you-type would change the base UI and send a request for each pause in typing.
- **TV search is a prototype, off by default.** The API contract only has movie endpoints, and the README says not to change it.
So the TV feature works only against the mock, behind `NEXT_PUBLIC_ENABLE_TV_PROTOTYPE`.
With the flag off (the default), the app only uses the movie contract, the UI is unchanged, and every `/tv/...` URL shows "Page not found".
The endpoints the backend would need are specified in [docs/TV_API_PROPOSAL.md](docs/TV_API_PROPOSAL.md).

### Mock API

The mock uses Next.js route handlers, as the README suggests.

- **Routes:** `app/api/mock/v1/` (movies, and TV for the prototype).
- **Fixtures and helpers:** `app/mocks/`. It returns fixed JSON and never calls TMDB.
- **Separation:** no app code imports from `app/mocks` or `app/api/mock`. The app only knows `NEXT_PUBLIC_API_BASE_URL`, so the mock can be deleted without changing app code.
- **Errors** use `application/problem+json`, as in the contract.

The fixtures have 50 named movies (`app/mocks/fixtures/movies.json`) and 80 generated "Batman: Mock Movie N" and "Spiderman: Mock Movie N" entries, so search has several pages.
Only movie `268` has real data (poster, release date, overview, details and trailer).
The Batman (`100005`) also has its real runtime, tagline and genres.
The other named movies have placeholder details, and their trailers reuse one placeholder YouTube video.
Movie `268` also has a made-up Vimeo video, to test that the page only embeds YouTube videos.

#### Trigger values

| Endpoint | Case | Trigger |
|---|---|---|
| `GET /movies/trending` | Normal list | Always (10 movies) |
| `GET /movies/search` | Results over several pages | `batman` (51 results, 3 pages) |
| `GET /movies/search` | No results | `noresults` |
| `GET /movies/search` | Slow response (about 3 seconds) | `slow` (returns all 130 movies) |
| `GET /movies/search` | Server error (`503`) | `error` |
| `GET /movies/search` | Invalid request (`400`) | Empty `query`, or `page` outside 1–500 (for example `page=0` or `page=abc`) |
| `GET /movies/{id}` | Found, with full details | `268` |
| `GET /movies/{id}` | Found, with generated details | `100001`–`100049` |
| `GET /movies/{id}` | Found, with `null` runtime and tagline, and no genres | `100050` and up |
| `GET /movies/{id}` | Not found (`404`) | `999999` |
| `GET /movies/{id}` | Invalid id (`400`) | `abc`, `0`, `-1`, `1.5` |
| `GET /movies/{id}/videos` | With a trailer | `268` (also has a non-YouTube video, which the page ignores), `100001`–`100049` |
| `GET /movies/{id}/videos` | No videos | `100050` and up |
| `GET /movies/{id}/videos` | Not found (`404`) | `999999` |

How these show in the UI:

- `slow` shows the loading skeleton for about 3 seconds.
Search results are cached for 60 seconds, so searching `slow` again within a minute is instant. To see the skeleton again, wait a minute or restart `pnpm dev`.
- `error` shows the error page. "Try again" fetches the data again from the server.
- `noresults` shows "No movies match that search."
- **The** `400` **cases** are reachable through the API directly. The app never sends them: an empty search returns to the trending list, and a `page` outside 1–500 in the URL (for example `page=0` or `page=abc`) redirects to page 1.
A page above the last page (for example `/?query=batman&page=9`) moves to the last page.
- `/movies/999999` and `/movies/abc` show the "Movie not found" page. Any other unknown URL, for example `/foo`, shows "Page not found".

Two behaviours the contract does not define, which the mock assumes:

- `GET /movies/{id}/videos` returns `404` when the movie does not exist (the same as `GET /movies/{id}`).
- A `page` above `totalPages` returns `200` with an empty `results` array.

### Rendering strategy

Most of the app is server-rendered. Only the parts that need the browser are client components.

**Server components:**

- `app/page.tsx` reads `query`, `page` and (for the TV prototype) `type` from the URL and renders either the search results or the trending list.
- `SearchResults`, `TrendingResults` and the detail pages (`app/movies/[id]`) fetch on the server through `lib/api.ts`, which is `server-only`.
- `Pagination` is plain links, so it needs no client code.

Why: the HTML arrives with the content already in it, API calls stay on the server (nothing is fetched from the browser), and results and pagination are plain links that work with the Back button and refresh.

**Client components (**`"use client"`**):**

- `SearchBar`: it holds the input value and navigates with the router.
- `FocusHeading`: it moves keyboard focus to the new heading after a search, a page change, opening a movie, an error or a not-found page.
- `BackLink`: the detail page's back link goes back to the search results, or home if the page was opened directly.
- `app/error.tsx`: Next.js requires error boundaries to be client components.

**Loading and errors.** These work the same way as the trending section:

- Search results are wrapped in `<Suspense>`, keyed by query and page, with the same `MovieGridSkeleton` as `app/loading.tsx`. A new search or page shows the skeleton again.
- `app/error.tsx` catches API errors. Its "Try again" button fetches again from the server, not only re-renders.
- The detail page has its own `loading.tsx` and `not-found.tsx`.

**Caching (P3):**

| Request | Cache |
|---|---|
| Trending | None (`no-store`), as in the base repo |
| Search | 60 seconds |
| Movie details and videos | 1 hour |

Only successful (`200`) responses are cached, so errors are never cached.
To allow this, the base repo's `export const dynamic = "force-dynamic"` was removed from `app/page.tsx`, because it forces every request on the page to skip the cache.
The page still renders on each request, because it reads the URL's search parameters, and `pnpm build` still works without a running API.

### Accessibility

- The search form has `role="search"` and a label. The search input is `type="search"`, so Esc clears it.
- After a search, a page change, opening a movie, an error or a not-found page, keyboard focus moves to the new heading. Screen readers then announce it, for example the query and the number of results. Focus only moves after the user has clicked or pressed a key, never on a fresh page load.
- All links and buttons have a visible focus ring.
- Posters are read as "Poster for Batman", or "No poster available for Batman" when there is none.
- Cards and detail pages use the same wording: a card link is read as "Batman, Release year 1989, Rating 7.2 out of 10" instead of "star 7.2".
- "Back to movies" on the detail page returns to the search results, with the same query, page and scroll position.
- The loading skeletons have `role="status"` with a "Loading…" text for screen readers.
- The trailer iframe has a title, for example "Batman: Official Trailer".
- Detail, not-found and error pages have their own page titles, for example "Batman | Movie Search Case" and "Movie not found | Movie Search Case".
- The runtime is read as "2 hours 6 minutes", not "2h 6m".

Focus handling was tested manually with the keyboard and VoiceOver.

### TV prototype (optional)

To try it, add this to `.env.local` and restart `pnpm dev`:

```bash
NEXT_PUBLIC_ENABLE_TV_PROTOTYPE=true
```

A "Movies / TV shows" choice appears next to the search box. With "TV shows" chosen and an empty search box, the home page shows trending TV shows.
Try `gotham` for several pages of TV results, and `/tv/200004` for a detail page with a trailer.
The same `noresults`, `slow` and `error` triggers work for TV.
The full list of TV trigger values, and the spec for the backend, are in [docs/TV_API_PROPOSAL.md](docs/TV_API_PROPOSAL.md).

---

## Original assignment (base README)

> **Everything below this line is the original README from the base repo, unchanged.**
> The submission notes above describe what was built.

---

This is the frontend part of the DEPT Full-Stack Coding Challenge (Movie Search).

The app uses Next.js 16 (App Router) and Tailwind CSS.
It shows this week's trending movies, fetched from a backend API.

You work **without the real backend**. Instead, you build a small mock API that follows the [API contract](#api-contract) below.
A separate backend developer builds the real API against the same contract.
When both are done, your app must work with the real API by changing only `NEXT_PUBLIC_API_BASE_URL`.

## Your tasks

### P0: core task (do this first)

1. **Mock API**: build a mock that follows the [API contract](#api-contract).
   See [Mock API requirements](#mock-api-requirements).
2. **Search**: wire the search box (`components/SearchBar/`) to `GET /movies/search`.
   Add a `searchMovies(query, page)` function in `lib/api.ts`.
   Follow the same `apiFetch` pattern as `getTrendingMovies`.
   Render the results with the existing `MovieCard` and `TrendingGrid` components.
3. **Pagination**: add pagination UI driven by `page`, `totalPages` and `totalResults`.
   Next/prev, page numbers or infinite scroll: your choice.

### P1: expected once P0 works

- **Loading, empty and error states** for search.
  Handle them the same way as the trending section (see `app/loading.tsx` and `app/error.tsx`).
  Use the slow and error cases of your mock to show that they work.
- **Accessibility**: the app must work with a keyboard and a screen reader.
Form controls need labels. Focus states need to be visible.

### P2: if you have time

- A **movie detail page** (`/movies/[id]` or similar) that uses `GET /movies/{id}`.
- Embed the **trailer** from YouTube, using `GET /movies/{id}/videos`.
- Add both endpoints to your mock.

### P3: stretch

- TV/series search next to movies.
- Caching or performance work on search (debouncing, revalidation).

### Guidelines

- Reuse the existing components and the Tailwind setup.
- Do not add a new state-management or styling approach.
  A mock API is allowed for this task. It is the only exception.
- Do not change the contract. If you think it is wrong, explain why in your notes.
- Be ready to explain your rendering strategy.
  What is server-rendered, what is client-rendered, and why?

## Using AI

You may use AI tools. They are a normal part of the job here, so use them if that is how you work.
We assess how you build the solution and how you reason about it.
Make sure your submission shows your own judgment and understanding.
Do not submit generated output that you have not reviewed.

## Mock API requirements

### Approach

We suggest **Next.js route handlers**, because they need no new tools.
For example, add routes under `app/api/mock/v1/movies/`.
Then set this in `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/mock/v1
```

You may choose another approach, such as MSW (Mock Service Worker) or json-server.
If you do, explain why in your notes.

### Rules

- Return fixed JSON data (fixtures). Do not call TMDB from the mock.
- Keep the mock separate from the app code, so it is easy to remove later.
- The app code must not know it talks to a mock.
  Only the base URL changes.

### Cases the mock must cover

| Endpoint | Case | How to trigger it (suggestion) |
|---|---|---|
| `GET /movies/trending` | Normal list | Always |
| `GET /movies/search` | Results over several pages (at least 3) | Any normal query, for example `batman` |
| `GET /movies/search` | No results | Query `noresults` |
| `GET /movies/search` | Slow response (about 3 seconds) | Query `slow` |
| `GET /movies/search` | Server error (`503`) | Query `error` |
| `GET /movies/search` | Invalid request (`400`) | Empty `query`, or `page` out of range |
| `GET /movies/{id}` (P2) | Movie found, and not found (`404`) | Known and unknown IDs |
| `GET /movies/{id}/videos` (P2) | With a trailer, and with no videos | Different IDs |

You may pick other trigger values. List them in your notes so reviewers can try each case.

## API contract

The frontend and backend are built separately. Both sides must follow this contract exactly.
Do not change field names or shapes.

- Base URL: `http://localhost:5080/api/v1`
- Field names use camelCase.
- Dates use the format `YYYY-MM-DD`.
- Fields marked `| null` can be `null`.

### Movie object

All movie endpoints use this shape. It is the same shape the trending endpoint returns today.

```json
{
  "id": 268,
  "title": "Batman",
  "overview": "Batman must face his most ruthless nemesis…",
  "posterPath": "/cij4dd21v2Rk2YtUQbV5kW69WB2.jpg",
  "backdropPath": "/2va32apQP97gvUxaMnL5wYt4CRB.jpg",
  "voteAverage": 7.2,
  "releaseDate": "1989-06-21"
}
```

`overview`, `posterPath`, `backdropPath` and `releaseDate` are `string | null`.

### `GET /movies/trending` (already built)

Returns an array of movie objects: `Movie[]`.

### `GET /movies/search?query={query}&page={page}` (P0)

| Parameter | Required | Rules |
|---|---|---|
| `query` | yes | Not empty and not only spaces. |
| `page` | no | Whole number from 1 to 500. Default is 1. |

Response `200 OK`:

```json
{
  "page": 1,
  "totalPages": 12,
  "totalResults": 231,
  "results": [ /* Movie objects, up to 20 per page */ ]
}
```

When nothing matches, the response is still `200 OK`.
It has `"totalPages": 0`, `"totalResults": 0` and `"results": []`.

### `GET /movies/{id}` (P2)

Response `200 OK`: a movie object with three extra fields.

```json
{
  "id": 268,
  "title": "Batman",
  "overview": "…",
  "posterPath": "…",
  "backdropPath": "…",
  "voteAverage": 7.2,
  "releaseDate": "1989-06-21",
  "runtime": 126,
  "tagline": "Have you ever danced with the devil in the pale moonlight?",
  "genres": ["Fantasy", "Action", "Crime"]
}
```

`runtime` is in minutes and is `number | null`. `tagline` is `string | null`.
If the movie does not exist, the response is `404 Not Found`.

### `GET /movies/{id}/videos` (P2)

Response `200 OK`: an array of videos. It is empty when the movie has no videos.

```json
[
  {
    "key": "dgC9Q0uhX70",
    "name": "Official Trailer",
    "site": "YouTube",
    "type": "Trailer"
  }
]
```

The frontend embeds a YouTube video with `https://www.youtube.com/embed/{key}`.
It only uses videos where `site` is `"YouTube"`.

### Errors

Every error uses the existing `application/problem+json` format:

```json
{
  "type": "about:blank",
  "title": "Invalid request",
  "status": 400,
  "detail": "The 'query' parameter is required."
}
```

| Status | When |
|---|---|
| `400 Bad Request` | A parameter breaks the rules above. |
| `404 Not Found` | The movie does not exist. |
| `503 Service Unavailable` | TMDB is down or did not respond. |
| `500 Internal Server Error` | Any other failure. |

## Getting started

You need Node 22+ and [pnpm](https://pnpm.io/installation).
You do **not** need .NET or a TMDB token.

```bash
cp .env.example .env.local
# the default already points at http://localhost:3000/api/mock/v1
pnpm install
pnpm dev
```

The app runs at `http://localhost:3000`.

Until your mock serves `GET /movies/trending`, the home page shows the error screen.
This is expected, because the page loads trending movies on every request.
Build the trending mock first.

## Checks

```bash
pnpm lint && pnpm typecheck && pnpm test
```

## Submitting

Include a short note on:

- What you prioritized and what you skipped, and why.
- How you built the mock, and the trigger values for each case.
- Your rendering strategy (server vs client rendering) and the reasons for it.
