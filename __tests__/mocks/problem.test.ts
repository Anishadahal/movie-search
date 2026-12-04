import { describe, it, expect } from "vitest";
import { problem } from "~/app/mocks/problem";

const errorCases = [
  {
    status: 400,
    title: "Bad Request",
    detail: "A parameter breaks the rules above.",
  },
  {
    status: 404,
    title: "Not Found",
    detail: "The movie does not exist.",
  },
  {
    status: 503,
    title: "Service Unavailable",
    detail: "TMDB is down or did not respond.",
  },
  {
    status: 500,
    title: "Internal Server Error",
    detail: "Unexpected error.",
  },
];

describe("problem", () => {
  it.each(errorCases)(
    "should return a valid problem response for HTTP $status ($title)",
    async ({ status, title, detail }) => {
      const response = problem(status, title, detail);

      expect(response.status).toBe(status);

      expect(response.headers.get("Content-Type")).toBe(
        "application/problem+json",
      );

      expect(await response.json()).toEqual({
        type: "about:blank",
        title,
        status,
        detail,
      });
    },
  );
});
