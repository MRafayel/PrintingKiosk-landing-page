"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * The current width of `ref`'s element in CSS pixels, kept up to date as
 * it resizes. Null until the first measurement.
 */
export function useElementWidth(ref: RefObject<Element | null>): number | null {
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

/**
 * The factor that scales a design `designWidth` pixels wide to the current
 * width of `ref`'s element. Null until the first measurement, so callers
 * can hold the content back instead of showing it at the wrong size.
 */
export function useFitScale(ref: RefObject<Element | null>, designWidth: number): number | null {
  const width = useElementWidth(ref);
  return width === null ? null : width / designWidth;
}
