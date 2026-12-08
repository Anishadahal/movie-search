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

  describe("rendering", () => {
    it("should render an accessible search input", () => {
      render(<SearchBar />);

      expect(
        screen.getByRole("searchbox", {
          name: "Search for a movie",
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: "Search" }),
      ).toBeInTheDocument();
    });

    it("should initialize with an empty query by default", () => {
      render(<SearchBar />);

      expect(screen.getByRole("searchbox")).toHaveValue("");
    });

    it("should initialize with the provided default query", () => {
      render(<SearchBar defaultQuery="batman" />);

      expect(screen.getByRole("searchbox")).toHaveValue("batman");
    });
  });

  describe("input interaction", () => {
    it("should update the search input", () => {
      render(<SearchBar />);

      const input = screen.getByRole("searchbox");

      fireEvent.change(input, {
        target: { value: "batman" },
      });

      expect(input).toHaveValue("batman");
    });

    it("should allow editing an existing query", () => {
      render(<SearchBar defaultQuery="batman" />);

      const input = screen.getByRole("searchbox");

      fireEvent.change(input, {
        target: { value: "inception" },
      });

      expect(input).toHaveValue("inception");
    });
  });

  describe("search submission", () => {
    const searchCases = [
      {
        query: "batman",
        expectedUrl: "/?query=batman&page=1",
      },
      {
        query: "  batman  ",
        expectedUrl: "/?query=batman&page=1",
      },
      {
        query: "dark knight",
        expectedUrl: "/?query=dark+knight&page=1",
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
    ];

    it.each(searchCases)(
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

  describe("URL query synchronization", () => {
    it("should reset the input when the query key changes", () => {
      const { rerender } = render(
        <SearchBar key="batman" defaultQuery="batman" />,
      );

      rerender(<SearchBar key="inception" defaultQuery="inception" />);

      expect(screen.getByRole("searchbox")).toHaveValue("inception");
    });

    it("should preserve the edited input when the query key is unchanged", () => {
      const { rerender } = render(
        <SearchBar key="batman" defaultQuery="batman" />,
      );

      fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: "dark knight" },
      });

      rerender(<SearchBar key="batman" defaultQuery="batman" />);

      expect(screen.getByRole("searchbox")).toHaveValue("dark knight");
    });

    it("should clear the input when the query key becomes empty", () => {
      const { rerender } = render(
        <SearchBar key="batman" defaultQuery="batman" />,
      );

      rerender(<SearchBar key="" defaultQuery="" />);

      expect(screen.getByRole("searchbox")).toHaveValue("");
    });
  });
});
