import { VALID_NUMBER_REGEX } from "./search";

export function parseMovieId(rawId: string): number | null {
  if (!VALID_NUMBER_REGEX.test(rawId)) {
    return null;
  }

  const id = Number(rawId);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
