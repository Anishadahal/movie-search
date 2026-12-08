# Backend requirements: TV/series endpoints

|              |                                                          |
| ------------ | -------------------------------------------------------- |
| **Status**   | Proposed. Not part of the agreed API contract yet.       |
| **Frontend** | Prototype built, behind a feature flag (off by default). |
| **Mock API** | All four endpoints are available in the frontend mock.   |
| **Backend**  | Not started.                                             |

## 1. Background

The README lists "TV/series search next to movies" as a P3 stretch goal.
The [API contract](../README.md#api-contract) only covers movies, and the README says not to change it.
The app must also work with the real backend by changing only `NEXT_PUBLIC_API_BASE_URL`.

So I built TV search as a **prototype against the mock API**, switched off by default.
This document is the spec the backend needs to implement to make the prototype work with the real API.
When the backend ships these endpoints, the frontend only has to switch the flag on. No frontend code changes are needed.

## 2. Try the frontend prototype

1. In `.env.local`, point the app at the mock and switch the flag on:
   ```bash
     NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/mock/v1
     NEXT_PUBLIC_ENABLE_TV_PROTOTYPE=true
   ```
2. Restart `pnpm dev`. `NEXT_PUBLIC_` values are only read when the server starts.
3. A **Movies / TV shows** choice appears next to the search box.

| What           | Where                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| Trending TV    | Choose "TV shows" with an empty search box, or open `/?type=tv`                                             |
| TV search      | Choose "TV shows" and search, or open `/?query=gotham&page=1&type=tv`                                       |
| TV detail page | `/tv/{id}`, for example `/tv/200004`                                                                        |
| Mock endpoints | `/api/mock/v1/tv/trending`, `/api/mock/v1/tv/search`, `/api/mock/v1/tv/{id}`, `/api/mock/v1/tv/{id}/videos` |
| Mock fixtures  | `app/mocks/fixtures/tvShows.ts`                                                                             |

Mock trigger values, so each case below can be seen in the UI:

| Endpoint              | Case                                | Trigger                               |
| --------------------- | ----------------------------------- | ------------------------------------- |
| `GET /tv/trending`    | Trending shows                      | No trigger: always 6 shows            |
| `GET /tv/search`      | Results over several pages          | `gotham` (46 results, 3 pages)        |
| `GET /tv/search`      | No results                          | `noresults`                           |
| `GET /tv/search`      | Slow response (about 3 seconds)     | `slow`                                |
| `GET /tv/search`      | Server error (`503`)                | `error`                               |
| `GET /tv/search`      | Invalid request (`400`)             | Empty `query`, or `page` out of range |
| `GET /tv/{id}`        | Full details                        | `200001`–`200006`                     |
| `GET /tv/{id}`        | Null details                        | `200050` and up                       |
| `GET /tv/{id}`        | Not found (`404`) / invalid (`400`) | `999999` / `abc`                      |
| `GET /tv/{id}/videos` | With a trailer / no videos          | `200004` / `200050`                   |

## 3. General rules

These are the same rules as the movie contract:

- Base URL: `http://localhost:5080/api/v1`
- Field names use camelCase.
- Dates use the format `YYYY-MM-DD`.
- Fields marked `| null` can be `null`. A missing value is `null`, never an empty string.
- Errors use the existing `application/problem+json` format.
- The existing movie endpoints and the movie object **must not change**.

The example values below are for illustration only.

## 4. TV show object

TV shows get their own object instead of reusing the movie object.
TMDB uses different names for TV (`name` and `first_air_date` instead of `title` and `release_date`).
Keeping the two separate means the movie contract stays exactly as it is.

| Field          | Type             | Source in TMDB                                       |
| -------------- | ---------------- | ---------------------------------------------------- |
| `id`           | `number`         | `id`                                                 |
| `name`         | `string`         | `name`                                               |
| `overview`     | `string \| null` | `overview`                                           |
| `posterPath`   | `string \| null` | `poster_path`                                        |
| `backdropPath` | `string \| null` | `backdrop_path`                                      |
| `voteAverage`  | `number`         | `vote_average`                                       |
| `firstAirDate` | `string \| null` | `first_air_date` (TMDB can send `""`; return `null`) |

```json
{
  "id": 1396,
  "name": "Breaking Bad",
  "overview": "A high school chemistry teacher diagnosed with cancer…",
  "posterPath": "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
  "backdropPath": "/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
  "voteAverage": 8.9,
  "firstAirDate": "2008-01-20"
}
```

## 5. Endpoints

### 5.1 `GET /tv/trending`

The TV version of `GET /movies/trending`: this week's trending shows.

Response `200 OK`: an array of TV show objects (section 4), not paged, the same as trending movies.
Source in TMDB: `GET /trending/tv/week`.

```json
[
  {
    "id": 1396,
    "name": "Breaking Bad",
    "overview": "…",
    "posterPath": "…",
    "backdropPath": "…",
    "voteAverage": 8.9,
    "firstAirDate": "2008-01-20"
  }
]
```

- The path `trending` must not be read as an `id` for `GET /tv/{id}`.

### 5.2 `GET /tv/search?query={query}&page={page}`

The same parameters, paging and empty result as `GET /movies/search`.

| Parameter | Required | Rules                                     |
| --------- | -------- | ----------------------------------------- |
| `query`   | yes      | Not empty and not only spaces.            |
| `page`    | no       | Whole number from 1 to 500. Default is 1. |

Response `200 OK`:

```json
{
  "page": 1,
  "totalPages": 3,
  "totalResults": 48,
  "results": [/* TV show objects, up to 20 per page; 20 is the PAGE_SIZE */]
}
```

- Up to **20** results per page.
- When nothing matches, the response is still `200 OK`, with `"totalPages": 0`, `"totalResults": 0` and `"results": []`.

### 5.3 `GET /tv/{id}`

Response `200 OK`: a TV show object with these extra fields.

| Field              | Type             | Source in TMDB                                      |
| ------------------ | ---------------- | --------------------------------------------------- |
| `lastAirDate`      | `string \| null` | `last_air_date`                                     |
| `numberOfSeasons`  | `number \| null` | `number_of_seasons`                                 |
| `numberOfEpisodes` | `number \| null` | `number_of_episodes`                                |
| `tagline`          | `string \| null` | `tagline` (TMDB can send `""`; return `null`)       |
| `genres`           | `string[]`       | `genres[].name`; an empty array when there are none |

```json
{
  "id": 1396,
  "name": "Breaking Bad",
  "overview": "…",
  "posterPath": "…",
  "backdropPath": "…",
  "voteAverage": 8.9,
  "firstAirDate": "2008-01-20",
  "lastAirDate": "2013-09-29",
  "numberOfSeasons": 5,
  "numberOfEpisodes": 62,
  "tagline": "Remember my name.",
  "genres": ["Drama", "Crime"]
}
```

### 5.4 `GET /tv/{id}/videos`

Response `200 OK`: the same video shape as `GET /movies/{id}/videos`.
It is an empty array when the show has no videos.

```json
[
  {
    "key": "HhesaQXLuRY",
    "name": "Official Trailer",
    "site": "YouTube",
    "type": "Trailer"
  }
]
```

The frontend only embeds videos where `site` is `"YouTube"`, and prefers `type: "Trailer"`.

## 6. Errors

| Status                      | When                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `400 Bad Request`           | `query` is missing or empty, `page` is outside 1–500, or `id` is not a positive whole number. |
| `404 Not Found`             | The TV show does not exist (`/tv/{id}` and `/tv/{id}/videos`).                                |
| `503 Service Unavailable`   | TMDB is down or did not respond.                                                              |
| `500 Internal Server Error` | Any other failure.                                                                            |

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "No TV show exists with id 999999."
}
```

## 7. How the frontend uses these endpoints

This is what the prototype already does, so the backend can plan for it:

- All requests are made on the server (Next.js server components), not from the browser.
- Trending is not cached. Search responses are cached for **60 seconds**, and details and videos for **1 hour**.
- With "TV shows" chosen and no search, the home page shows trending TV.
- A `404` from `/tv/{id}` shows the "TV show not found" page.
- Any other error shows the error page with a "Try again" button.
- If `page` is higher than `totalPages`, the frontend moves the user to the last page.

## 8. Acceptance criteria

- [ ] `GET /tv/trending`, `GET /tv/search`, `GET /tv/{id}` and `GET /tv/{id}/videos` return the shapes in sections 4 and 5.
- [ ] All nullable fields return `null` (not `""` or a missing key) when TMDB has no value.
- [ ] Validation and error responses match section 6, in `application/problem+json`.
- [ ] Search returns at most 20 results per page, and `200` with empty results when nothing matches.
- [ ] The movie endpoints and the movie object are unchanged.
- [ ] With `NEXT_PUBLIC_API_BASE_URL` pointing at the backend and `NEXT_PUBLIC_ENABLE_TV_PROTOTYPE=true`, trending TV, TV search, paging, the detail page and the trailer work in the app.

## 9. Open questions

- Should a later "multi search" endpoint return movies and shows together, or should they stay separate as proposed here?
- Should `GET /tv/{id}` include season details, or should seasons get their own endpoint later?
