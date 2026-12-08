"use client";

import { FocusHeading } from "~/components/FocusHeading";

export default function Error({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10">
      <title>Something went wrong | Movie Search Case</title>
      <FocusHeading as="h1" className="text-2xl font-semibold text-foreground">
        Something went wrong
      </FocusHeading>
      <p className="text-sm text-muted">
        We couldn&apos;t reach the movie API. It might be slow, down, or
        unreachable right now.
      </p>
      <button
        type="button"
        onClick={retry}
        className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        Try again
      </button>
    </main>
  );
}
