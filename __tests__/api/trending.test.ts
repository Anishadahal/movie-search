import { describe, expect, it } from "vitest";
import { GET } from "~/app/api/mock/v1/movies/trending/route";
import type { Movie } from "~/types/movie";

describe("GET /movies/trending", () => {
  it("Should return a successful response", async () => {
    const response = GET();

    expect(response.status).toBe(200);
  });

  it("Should return a non-empty array of movies", async () => {
    const response = GET();

    const movies: Movie[] = await response.json();

    expect(Array.isArray(movies)).toBe(true);
    expect(movies.length).toBeGreaterThan(0);
  });

  it("Should return movies matching the API contract", async () => {
    const response = GET();
    const movies: Movie[] = await response.json();

    for (const movie of movies) {
      expect(movie.id).toEqual(expect.any(Number));
      expect(movie.title).toEqual(expect.any(String));
      expect(movie.voteAverage).toEqual(expect.any(Number));

      const nullableFields = [
        movie.overview,
        movie.posterPath,
        movie.backdropPath,
        movie.releaseDate,
      ];

      for (const value of nullableFields) {
        expect(value === null || typeof value === "string").toBe(true);
      }
    }
  });
});
