export const VALID_NUMBER_REGEX = /^\d+$/;

// The TV search prototype is off by default, so the app only uses the agreed
// movie contract. Set NEXT_PUBLIC_ENABLE_TV_PROTOTYPE=true with the mock API.
export const TV_PROTOTYPE_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_TV_PROTOTYPE === "true";
