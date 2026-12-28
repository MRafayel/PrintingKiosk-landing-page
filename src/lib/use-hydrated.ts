"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while server rendering and during hydration, true from then on.
 * For effects that must not be in the server's HTML: content they hide
 * would stay hidden for a visitor whose JavaScript never runs.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
