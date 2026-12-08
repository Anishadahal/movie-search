import { ratingText } from "~/lib/media";

interface RatingProps {
  value: number;
}

export function Rating({ value }: RatingProps) {
  const rating = value.toFixed(1);

  return (
    <span>
      <span aria-hidden="true">★ {rating}</span>
      <span className="sr-only">{ratingText(value)}</span>
    </span>
  );
}
