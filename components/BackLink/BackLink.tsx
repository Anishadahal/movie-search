"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

interface BackLinkProps {
  className?: string;
  children: React.ReactNode;
}

function cameFromInsideApp() {
  const [entry] = performance.getEntriesByType("navigation");

  return entry !== undefined && entry.name !== window.location.href;
}

export function BackLink({ className, children }: BackLinkProps) {
  const router = useRouter();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      return;
    }

    if (cameFromInsideApp()) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link href="/" onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
