import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { SearchBar } from "~/components/SearchBar";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

const { mockPush } = vi.hoisted(() => ({
  mockPush: vi.fn(),
}));

describe("SearchBar", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("should render an accessible search input", () => {
    render(<SearchBar />);

    expect(
      screen.getByRole("searchbox", {
        name: "Search for a movie",
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("should update the search input", () => {
    render(<SearchBar />);

    const input = screen.getByRole("searchbox");

    fireEvent.change(input, {
      target: { value: "batman" },
    });

    expect(input).toHaveValue("batman");
  });

  it.each([
    {
      query: "batman",
      expectedUrl: "/?query=batman&page=1",
    },
    {
      query: "  batman  ",
      expectedUrl: "/?query=batman&page=1",
    },
    {
      query: "Batman & Robin",
      expectedUrl: "/?query=Batman+%26+Robin&page=1",
    },
    {
      query: "",
      expectedUrl: "/",
    },
    {
      query: "   ",
      expectedUrl: "/",
    },
  ])(
    'should navigate to "$expectedUrl" for query "$query"',
    ({ query, expectedUrl }) => {
      render(<SearchBar />);

      fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: query },
      });

      fireEvent.click(screen.getByRole("button", { name: "Search" }));

      expect(mockPush).toHaveBeenCalledExactlyOnceWith(expectedUrl);
    },
  );
});
