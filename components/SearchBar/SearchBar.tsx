"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";

export type SearchType = "movie" | "tv";

interface SearchBarProps {
  defaultQuery?: string;
  defaultType?: SearchType;
}

export function SearchBar({
  defaultQuery = "",
  defaultType = "movie",
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [type, setType] = useState<SearchType>(defaultType);

  const inputId = useId();
  const typeId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    // Restore focus to searchbox after remount on clear.
    if (!defaultQuery && document.activeElement === document.body) {
      inputRef.current?.focus();
    }
  }, [defaultQuery]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      router.push("/");
      return;
    }

    const params = new URLSearchParams({
      query: trimmedQuery,
      page: "1",
      ...(type === "tv" && { type }),
    });

    router.push(`/?${params.toString()}`);
  }

  return (
    <form
      role="search"
      aria-label="Movie search"
      onSubmit={handleSubmit}
      className="flex w-full max-w-md gap-2"
    >
      {TV_PROTOTYPE_ENABLED && (
        <>
          <label htmlFor={typeId} className="sr-only">
            Search in
          </label>

          <select
            id={typeId}
            value={type}
            onChange={(event) => setType(event.target.value as SearchType)}
            className="mr-1 shrink-0 rounded-md border border-border bg-surface px-2 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <option value="movie">Movies</option>
            <option value="tv">TV shows</option>
          </select>
        </>
      )}

      <label htmlFor={inputId} className="sr-only">
        {type === "tv" ? "Search for a TV show" : "Search for a movie"}
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="search"
        name="query"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={
          type === "tv" ? "Search for a TV show…" : "Search for a movie…"
        }
        className="w-full min-w-0 rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      />

      <button
        type="submit"
        className="shrink-0 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        Search
      </button>
    </form>
  );
}
