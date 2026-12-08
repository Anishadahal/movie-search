"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { cn } from "~/lib/cn";
import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";
import { userHasInteracted } from "~/lib/userInteraction";

export type SearchType = "movie" | "tv";

// Build home page URL for search
function searchUrl(query: string, type: SearchType) {
  const params = new URLSearchParams();

  if (query) {
    params.set("query", query);
    params.set("page", "1");
  }

  if (type === "tv") {
    params.set("type", type);
  }

  const search = params.toString();

  return search ? `/?${search}` : "/";
}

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
  const [isTransitioning, startTransition] = useTransition();

  // Keep the dropdown in step with the URL
  const [urlType, setUrlType] = useState(defaultType);
  if (defaultType !== urlType) {
    setUrlType(defaultType);
    setType(defaultType);
  }

  const inputId = useId();
  const typeId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const navigate = (url: string) => {
    startTransition(() => {
      router.push(url);
    });
  };

  useEffect(() => {
    // Restore focus to searchbox after remount on clear.
    if (
      !defaultQuery &&
      userHasInteracted() &&
      document.activeElement === document.body
    ) {
      inputRef.current?.focus();
    }
  }, [defaultQuery]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setQuery(value);

    if (!value && defaultQuery) {
      navigate(searchUrl("", type));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isTransitioning) return;

    navigate(searchUrl(query.trim(), type));
  }

  function handleTypeChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextType = event.target.value as SearchType;

    setType(nextType);
    navigate(searchUrl(query.trim(), nextType));
  }

  return (
    <form
      role="search"
      aria-label="Movie search"
      onSubmit={handleSubmit}
      aria-busy={isTransitioning}
      className={cn(
        "flex w-full max-w-md gap-2 transition-opacity",
        isTransitioning && "opacity-60",
      )}
    >
      {TV_PROTOTYPE_ENABLED && (
        <>
          <label htmlFor={typeId} className="sr-only">
            Search in
          </label>

          <select
            id={typeId}
            value={type}
            onChange={handleTypeChange}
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
        readOnly={isTransitioning}
        onChange={handleChange}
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

      <p role="status" className="sr-only">
        {isTransitioning ? "Loading results..." : ""}
      </p>
    </form>
  );
}
