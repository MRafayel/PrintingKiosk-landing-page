"use client";

import { useEffect, useRef, useState } from "react";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePrintLoop } from "../print-loop";
import { PaperStill } from "./paper-still";
import type { PaperField as PaperFieldScene } from "./scene";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How long after mount the scene starts loading. */
const LOAD_DELAY_MS = 250;
/** The backdrop's colour where far pages sit: what they fade towards. */
const FOG_COLOR = "#0a66ad";

/**
 * The hero's flying pages. The WebGL scene and three.js load after the
 * page is interactive, run only while the hero is on screen and the tab is
 * visible, and are replaced by a few still pages under reduced motion or
 * where WebGL is not available. Decorative: hidden from assistive tech and
 * never in the way of a click.
 */
export function PaperField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<PaperFieldScene | null>(null);
  const { phase, paperSource, copyBlock, kioskFrame } = usePrintLoop();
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
        getSource: () => paperSource.current?.getBoundingClientRect() ?? null,
        getGuard: () => copyBlock.current?.getBoundingClientRect() ?? null,
        getOccluder: () => kioskFrame.current?.getBoundingClientRect() ?? null,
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
  }, [reduceMotion, paperSource, copyBlock, kioskFrame]);

  useEffect(() => {
    if (ready) scene.current?.setRunning(onScreen && pageVisible);
  }, [ready, onScreen, pageVisible]);

  useEffect(() => {
    if (ready) scene.current?.setEmitting(phase === "printing" || phase === "done");
  }, [ready, phase]);

  if (reduceMotion || unsupported) return <PaperStill />;

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full transition-opacity duration-1000 data-[ready=false]:opacity-0"
      data-ready={ready}
    />
  );
}
