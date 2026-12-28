"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Whether the viewport matches a CSS media query, kept up to date. On the
 * server and during hydration it answers `false`, so markup that depends
 * on it must be right for "does not match" first.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
