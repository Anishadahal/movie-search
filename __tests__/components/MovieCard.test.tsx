import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MovieCard } from "../../components/MovieCard/MovieCard";

describe("MovieCard", () => {
  it("renders the movie title and rating", () => {
    render(
      <MovieCard
        movie={{
          id: 1,
          title: "A Trending Movie",
          overview: null,
          posterPath: null,
          backdropPath: null,
          voteAverage: 8.1,
          releaseDate: "2024-05-01",
        }}
      />,
    );

    expect(screen.getByText("A Trending Movie")).toBeInTheDocument();
    expect(screen.getByText("8.1 out of 10")).toBeInTheDocument();
    expect(screen.getByText("2024")).toBeInTheDocument();
  });

  it("describes the poster and hides the star from screen readers", () => {
    const { container } = render(
      <MovieCard
        movie={{
          id: 2,
          title: "A Movie With A Poster",
          overview: null,
          posterPath: "/poster.jpg",
          backdropPath: null,
          voteAverage: 8.1,
          releaseDate: null,
        }}
      />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "alt",
      "Poster for A Movie With A Poster",
    );

    expect(screen.getByText("★ 8.1")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("8.1 out of 10")).toBeInTheDocument();
  });
});
