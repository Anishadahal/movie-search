"use client";

import { useEffect, useRef } from "react";
import { cn } from "~/lib/cn";
import { userHasInteracted } from "~/lib/userInteraction";

interface FocusHeadingProps {
  as?: "h1" | "h2";
  label?: string;
  className?: string;
  children: React.ReactNode;
}

// A heading that takes keyboard focus when it appears, so keyboard and
// screen-reader users land on the new content after a page change.
export function FocusHeading({
  as: Heading = "h2",
  label,
  className,
  children,
}: FocusHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // A page change removes the link or input that had focus, so focus falls
    // back to <body>. Only then move it here, so we never take focus away
    // from something the user is using. Never on a fresh page load.
    if (userHasInteracted() && document.activeElement === document.body) {
      headingRef.current?.focus();
    }
  }, []);

  return (
    <Heading
      ref={headingRef}
      tabIndex={-1}
      aria-label={label}
      aria-labelledby={label}
      className={cn(className, "focus:outline-none")}
    >
      {children}
    </Heading>
  );
}
