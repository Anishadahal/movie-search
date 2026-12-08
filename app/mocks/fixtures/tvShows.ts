import type { Video } from "~/types/movie";
import type { TvShow, TvShowDetails } from "~/types/tv";
import { MOCK_TRAILER_KEY } from "./videos";

const namedShows: TvShowDetails[] = [
  {
    id: 200001,
    name: "Batman: The Animated Series",
    overview: "Sample overview for Batman: The Animated Series.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.5,
    firstAirDate: "1992-09-05",
    lastAirDate: "1995-09-15",
    numberOfSeasons: 2,
    numberOfEpisodes: 85,
    tagline: "The Dark Knight returns to Gotham.",
    genres: ["Animation", "Action", "Crime"],
  },
  {
    id: 200002,
    name: "The Batman",
    overview: "Sample overview for The Batman.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.6,
    firstAirDate: "2004-09-11",
    lastAirDate: "2008-03-08",
    numberOfSeasons: 5,
    numberOfEpisodes: 65,
    tagline: null,
    genres: ["Animation", "Action"],
  },
  {
    id: 200003,
    name: "Gotham",
    overview: "Sample overview for Gotham.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 7.5,
    firstAirDate: "2014-09-22",
    lastAirDate: "2019-04-25",
    numberOfSeasons: 5,
    numberOfEpisodes: 100,
    tagline: "Before the Dark Knight, there was Gotham.",
    genres: ["Crime", "Drama"],
  },
  {
    id: 200004,
    name: "Breaking Bad",
    overview: "Sample overview for Breaking Bad.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.9,
    firstAirDate: "2008-01-20",
    lastAirDate: "2013-09-29",
    numberOfSeasons: 5,
    numberOfEpisodes: 62,
    tagline: "Remember my name.",
    genres: ["Drama", "Crime"],
  },
  {
    id: 200005,
    name: "Better Call Saul",
    overview: "Sample overview for Better Call Saul.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.7,
    firstAirDate: "2015-02-08",
    lastAirDate: "2022-08-15",
    numberOfSeasons: 6,
    numberOfEpisodes: 63,
    tagline: null,
    genres: ["Crime", "Drama"],
  },
  {
    id: 200006,
    name: "Stranger Things",
    overview: "Sample overview for Stranger Things.",
    posterPath: null,
    backdropPath: null,
    voteAverage: 8.6,
    firstAirDate: "2016-07-15",
    lastAirDate: null,
    numberOfSeasons: 5,
    numberOfEpisodes: 42,
    tagline: "Every ending has a beginning.",
    genres: ["Drama", "Mystery", "Science Fiction"],
  },
];

const generatedShows: TvShowDetails[] = Array.from(
  { length: 45 },
  (_, index) => ({
    id: 200050 + index,
    name: `Gotham: Mock Show ${index + 1}`,
    overview: `Synthetic TV fixture ${index + 1} for testing search and pagination.`,
    posterPath: null,
    backdropPath: null,
    voteAverage: 5 + (index % 5),
    firstAirDate: null,
    lastAirDate: null,
    numberOfSeasons: null,
    numberOfEpisodes: null,
    tagline: null,
    genres: [],
  }),
);

const allShows = [...namedShows, ...generatedShows];

export const tvShows: TvShow[] = allShows.map((show) => ({
  id: show.id,
  name: show.name,
  overview: show.overview,
  posterPath: show.posterPath,
  backdropPath: show.backdropPath,
  voteAverage: show.voteAverage,
  firstAirDate: show.firstAirDate,
}));

// The named shows stand in for this week's trending TV.
export const trendingTvShows: TvShow[] = tvShows.slice(0, namedShows.length);

export function getTvShowDetails(id: number): TvShowDetails | undefined {
  return allShows.find((show) => show.id === id);
}

const namedShowIds = new Set(namedShows.map((show) => show.id));

export function getTvVideos(id: number): Video[] {
  if (!namedShowIds.has(id)) {
    return [];
  }

  return [
    {
      key: MOCK_TRAILER_KEY,
      name: "Official Trailer",
      site: "YouTube",
      type: "Trailer",
    },
  ];
}
