import Link from "next/link";

interface PaginationProps {
  query: string;
  page: number;
  totalPages: number;
  type?: "tv";
}

export function Pagination({ query, page, totalPages, type }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const getPageUrl = (targetPage: number) => {
    const params = new URLSearchParams({
      query,
      page: String(targetPage),
      ...(type && { type }),
    });

    return `/?${params.toString()}`;
  };

  const linkClass =
    "rounded-md border px-4 py-2 text-sm font-medium " +
    "transition-colors hover:bg-foreground/10 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

  return (
    <nav
      aria-label="Search results pagination"
      className="flex items-center justify-center gap-4"
    >
      {page > 1 && (
        <Link
          href={getPageUrl(page - 1)}
          aria-label="Previous page"
          className={linkClass}
        >
          Previous
        </Link>
      )}

      <span className="text-sm text-foreground">
        Page {page} of {totalPages}
      </span>

      {page < totalPages && (
        <Link
          href={getPageUrl(page + 1)}
          aria-label="Next page"
          className={linkClass}
        >
          Next
        </Link>
      )}
    </nav>
  );
}
