// Remembers whether the user has clicked or pressed a key on this page yet.
// Focus is only moved after a user action, never on a fresh page load, so a
// screen reader can start reading the new page as it normally does.
let hasInteracted = false;

if (typeof window !== "undefined") {
  const markInteracted = () => {
    hasInteracted = true;
  };

  window.addEventListener("pointerdown", markInteracted, {
    capture: true,
    once: true,
  });
  window.addEventListener("keydown", markInteracted, {
    capture: true,
    once: true,
  });
}

export function userHasInteracted(): boolean {
  return hasInteracted;
}
