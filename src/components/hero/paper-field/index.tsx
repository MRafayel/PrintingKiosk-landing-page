"use client";

import { useEffect, useRef, useState } from "react";
import {
  PAPER_CEILING_SELECTOR,
  PAPER_FLOOR_SELECTOR,
  PAPER_GUARD_SELECTOR,
  PAPER_OBSTACLE_SELECTOR,
} from "@/lib/paper-marks";
import { usePageVisible } from "@/lib/use-page-visible";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PaperStill } from "./paper-still";
import type { PaperField as PaperFieldScene } from "./scene";

/** How long after mount the scene starts loading. */
const LOAD_DELAY_MS = 250;
/** The backdrop's colour where far pages sit: what they fade towards. */
const FOG_COLOR = "#0a66ad";

/** Where the elements matching `selector` are on screen right now. */
function boxesOf(selector: string): DOMRect[] {
  return Array.from(document.querySelectorAll(selector), (element) => element.getBoundingClientRect());
}

/**
 * The hero's loose pages, drawn behind its content. The WebGL scene and
 * three.js load after the page is interactive, run only while the hero is
 * on screen and the tab is visible, and are replaced by a few still pages
 * under reduced motion or where WebGL is not available. Decorative: hidden
 * from assistive tech and never in the way of a click.
 *
 * The pages stay between the elements marked `PAPER_CEILING` and
 * `PAPER_FLOOR`, bounce off those marked `PAPER_OBSTACLE`, and go faint
 * behind those marked `PAPER_GUARD` (see `lib/paper-marks`).
 */
export function PaperField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<PaperFieldScene | null>(null);
  const reduceMotion = useReducedMotion();
  const pageVisible = usePageVisible();
  const [onScreen, setOnScreen] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element || reduceMotion) return;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(element);

    // After the page has settled: the scene is decoration and must not compete with first paint.
    const start = window.setTimeout(async () => {
      const { createPaperField } = await import("./scene");
      if (cancelled) return;
      const field = createPaperField(element, {
        getObstacles: () => boxesOf(PAPER_OBSTACLE_SELECTOR),
        getCeiling: () => document.querySelector(PAPER_CEILING_SELECTOR)?.getBoundingClientRect() ?? null,
        getFloor: () => document.querySelector(PAPER_FLOOR_SELECTOR)?.getBoundingClientRect() ?? null,
        getGuards: () => boxesOf(PAPER_GUARD_SELECTOR),
        fogColor: FOG_COLOR,
      });
      if (!field) {
        setUnsupported(true);
        return;
      }
      scene.current = field;
      setReady(true);
    }, LOAD_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(start);
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (ready) scene.current?.setRunning(onScreen && pageVisible);
  }, [ready, onScreen, pageVisible]);

  if (reduceMotion || unsupported) return <PaperStill />;

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full transition-opacity duration-1000 data-[ready=false]:opacity-0"
      data-ready={ready}
    />
  );
}
