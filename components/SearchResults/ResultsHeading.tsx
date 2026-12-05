"use client";

import { useEffect, useRef } from "react";

interface ResultsHeadingProps {
  label?: string;
  children: React.ReactNode;
}

export function ResultsHeading({ label, children }: ResultsHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Paging or searching removes the link/input that had focus, so focus
    // falls back to <body>. Move it to the new results instead.
    if (document.activeElement === document.body) {
      headingRef.current?.focus();
    }
  }, []);

  return (
    <h2
      ref={headingRef}
      tabIndex={-1}
      aria-label={label}
      className="text-lg font-medium text-foreground focus:outline-none"
    >
      {children}
    </h2>
  );
}
