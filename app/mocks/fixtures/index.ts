import type { Movie } from "~/types/movie";

import baseMovies from "./movies.json";
import { generateMovies } from "./generateMovies";

const fixtureConfigs = [
  { titlePrefix: "Batman", count: 30 },
  { titlePrefix: "Spider-Man", count: 50 },
];

let nextId = Math.max(0, ...baseMovies.map((movie) => movie.id)) + 1;

const generatedMovies = fixtureConfigs.flatMap((config) => {
  const fixtures = generateMovies({
    ...config,
    startId: nextId,
  });

  nextId += fixtures.length;

  return fixtures;
});

export const movies: Movie[] = [...baseMovies, ...generatedMovies];

export const trendingMovies: Movie[] = baseMovies.slice(0, 10);
