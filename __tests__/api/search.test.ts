import { describe, it, expect, vi } from "vitest";
import { GET } from "~/app/api/mock/v1/movies/search/route";
import { PAGE_SIZE } from "~/app/mocks/search";
import type { MovieSearchResponse } from "~/types/movie";

const createRequest = (params: Record<string, string> = {}) => {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/mock/v1";

  const url = new URL(`${baseUrl}/movies/search`);

  url.search = new URLSearchParams(params).toString();

  return new Request(url);
};

describe("GET /movies/search", () => {
  describe("Successful query search", () => {
    it("Should return matching movies", async () => {
      const response = await GET(createRequest({ query: "batman", page: "1" }));

      expect(response.status).toBe(200);

      const data: MovieSearchResponse = await response.json();
      expect(data.page).toBe(1);
      expect(data.totalPages).toBeGreaterThan(0);
      expect(data.results.length).toBeGreaterThan(0);
      expect(data.results.length).toBeLessThanOrEqual(PAGE_SIZE);

      expect(
        data.results.every((movie) =>
          movie.title.toLowerCase().includes("batman"),
        ),
      ).toBe(true);
    });

    it("Should perform case-insensitive search", async () => {
      const upperCaseResponse = await GET(
        createRequest({ query: "BATMAN", page: "1" }),
      );
      expect(upperCaseResponse.status).toBe(200);

      const upperCaseData: MovieSearchResponse = await upperCaseResponse.json();
      expect(upperCaseData.results.length).toBeGreaterThan(0);

      const lowerCaseResponse = await GET(
        createRequest({ query: "batman", page: "1" }),
      );
      expect(lowerCaseResponse.status).toBe(200);

      const lowerCaseData: MovieSearchResponse = await lowerCaseResponse.json();
      expect(lowerCaseData.results.length).toBeGreaterThan(0);

      expect(upperCaseData.results).toEqual(lowerCaseData.results);
    });
  });

  describe("Query validation", () => {
    it.each(["", " ", "   "])(
      'Should reject an invalid query "%s"',
      async (query) => {
        const response = await GET(createRequest({ query }));

        expect(response.status).toBe(400);
      },
    );

    it("Should reject a missing query", async () => {
      const response = await GET(createRequest());

      expect(response.status).toBe(400);
    });
  });

  describe("page validation", () => {
    it.each(["1", "500"])("Should accept valid page %s", async (page) => {
      const response = await GET(createRequest({ query: "batman", page }));

      expect(response.status).toBe(200);
    });

    it.each(["0", "-1", "501", "1.5", "abc", ""])(
      'Should reject invalid page "%s"',
      async (page) => {
        const response = await GET(createRequest({ query: "batman", page }));

        expect(response.status).toBe(400);
      },
    );

    it("Should default to page 1 when omitted", async () => {
      const response = await GET(createRequest({ query: "batman" }));

      expect(response.status).toBe(200);

      const data: MovieSearchResponse = await response.json();

      expect(data.page).toBe(1);
    });
  });

  describe("Pagination", () => {
    it("Should return the correct page number", async () => {
      const response = await GET(createRequest({ query: "batman", page: "1" }));

      expect(response.status).toBe(200);

      const data: MovieSearchResponse = await response.json();
      expect(data.page).toBe(1);
    });

    it("Should provide at least three pages for batman", async () => {
      const response = await GET(createRequest({ query: "batman" }));

      const data: MovieSearchResponse = await response.json();

      expect(data.totalPages).toBeGreaterThanOrEqual(3);
    });

    it("Should return different movies on different pages", async () => {
      const response = await GET(createRequest({ query: "batman", page: "1" }));

      const data: MovieSearchResponse = await response.json();

      expect(data.results.length).toBeGreaterThan(0);

      const secondPageResponse = await GET(
        createRequest({ query: "batman", page: "2" }),
      );

      const secondPageData: MovieSearchResponse =
        await secondPageResponse.json();

      expect(secondPageData.results.length).toBeGreaterThan(0);
      expect(secondPageData.results).not.toEqual(data.results);
    });
  });

  describe("Mock scenario", () => {
    it("Should return an empty response for 'noresults'", async () => {
      const response = await GET(createRequest({ query: "noresults" }));

      expect(response.status).toBe(200);

      const data: MovieSearchResponse = await response.json();

      expect(data.results.length).toBe(0);
      expect(data).toEqual({
        page: 1,
        totalPages: 0,
        totalResults: 0,
        results: [],
      });
    });

    it("Should return a problem response for 'error'", async () => {
      const response = await GET(createRequest({ query: "error" }));

      expect(response.status).toBe(503);

      expect(response.headers.get("content-type")).toBe(
        "application/problem+json",
      );

      expect(await response.json()).toMatchObject({
        type: "about:blank",
        status: 503,
        title: expect.any(String),
        detail: expect.any(String),
      });
    });
  });

  it("Should simulate a three-second delay", async () => {
    vi.useFakeTimers();

    try {
      const request = createRequest({ query: "slow" });
      const responsePromise = GET(request);

      const onResolved = vi.fn();
      void responsePromise.then(onResolved);

      await vi.advanceTimersByTimeAsync(2999);

      expect(onResolved).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);

      const response = await responsePromise;

      expect(response.status).toBe(200);
      expect(onResolved).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
});
