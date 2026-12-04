"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

interface SearchBarProps {
  defaultQuery?: string;
}

export function SearchBar({ defaultQuery = "" }: SearchBarProps) {
  const [query, setQuery] = useState(defaultQuery);

  const inputId = useId();
  const router = useRouter();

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
      <label htmlFor={inputId} className="sr-only">
        Search for a movie
      </label>

      <input
        id={inputId}
        type="search"
        name="query"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for a movie…"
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
