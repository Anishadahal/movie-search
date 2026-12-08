import { BackLink } from "~/components/BackLink";
import { FocusHeading } from "~/components/FocusHeading";

interface MediaNotFoundProps {
  title: string;
  itemName: string;
  backLabel: string;
}

// Not-found page for the movie and TV detail routes.
export function MediaNotFound({
  title,
  itemName,
  backLabel,
}: MediaNotFoundProps) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10">
      <FocusHeading as="h1" className="text-2xl font-semibold text-foreground">
        {title}
      </FocusHeading>
      <p className="text-sm text-muted">
        {`We couldn't find the ${itemName} you are searching for. It may have been removed, or the link may be wrong.`}
      </p>
      <BackLink className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
        {backLabel}
      </BackLink>
    </main>
  );
}
