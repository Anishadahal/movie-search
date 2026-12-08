import { notFound } from "next/navigation";
import { TV_PROTOTYPE_ENABLED } from "~/lib/constants";

// With the TV prototype switched off, every /tv/... URL shows the app's
// "Page not found" page.
export default function TvLayout({ children }: { children: React.ReactNode }) {
  if (!TV_PROTOTYPE_ENABLED) {
    notFound();
  }

  return children;
}
