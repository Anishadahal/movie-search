import type { MovieDetails } from "~/types/movie";

import baseMovies from "./movies.json";

type DetailFields = Pick<MovieDetails, "runtime" | "tagline" | "genres">;

const detailsById: Record<number, DetailFields> = {
  268: {
    runtime: 126,
    tagline: "Have you ever danced with the devil in the pale moonlight?",
    genres: ["Fantasy", "Action", "Crime"],
  },
  1000049: {
    runtime: 176,
    tagline: "Unmask the truth.",
    genres: ["Crime", "Mystery", "Thriller"],
  },
};

const GENRES = [
  "Action",
  "Adventure",
  "Crime",
  "Drama",
  "Fantasy",
  "Mystery",
  "Science Fiction",
  "Thriller",
];

const TAGLINES = [
  "Every legend has a beginning.",
  "Nothing is what it seems.",
  "One choice changes everything.",
  "Some stories never end.",
  "The truth will find you.",
];

function generatedDetails(id: number): DetailFields {
  return {
    runtime: 90 + (id % 7) * 10,
    tagline: TAGLINES[id % TAGLINES.length] ?? null,
    genres: [
      GENRES[id % GENRES.length],
      GENRES[(id + 3) % GENRES.length],
    ].filter((genre): genre is string => genre !== undefined),
  };
}

const emptyDetails: DetailFields = {
  runtime: null,
  tagline: null,
  genres: [],
};

const baseMovieIds = new Set(baseMovies.map((movie) => movie.id));

export function getDetailFields(id: number): DetailFields {
  if (detailsById[id]) {
    return detailsById[id];
  }

  return baseMovieIds.has(id) ? generatedDetails(id) : emptyDetails;
}
