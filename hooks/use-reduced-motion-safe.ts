"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Reduced-motion preference that is safe to branch markup on. It reports
 * `false` on the server and during hydration, so both render the same tree,
 * then switches to the real value. (Motion's useReducedMotion reads the real
 * value immediately, which breaks hydration.)
 */
export function useReducedMotionSafe() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
