"use client";

import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePhase } from "@/lib/use-phase";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** What the kiosk in the hero is doing right now. The loop starts on "printing". */
export const PRINT_PHASES = ["printing", "done", "scan", "arriving"] as const;
export type PrintPhase = (typeof PRINT_PHASES)[number];

/** When each later phase starts, in ms from the top of the loop, and the rest before it repeats. */
const PHASE_STARTS = [4200, 7400, 11000] as const;
const LOOP_REST_MS = 3600;

interface PrintLoop {
  phase: PrintPhase;
  /** The spot in the picture where pages leave the kiosk. */
  paperSource: RefObject<HTMLSpanElement | null>;
  /** The block of copy that flying pages must stay faint behind. */
  copyBlock: RefObject<HTMLDivElement | null>;
  /** The kiosk picture: far pages are behind it, so they vanish where it is. */
  kioskFrame: RefObject<HTMLDivElement | null>;
}

const PrintLoopContext = createContext<PrintLoop | null>(null);

/**
 * Runs the hero's one story (print, take, scan, files arrive) and shares it
 * with the kiosk's screen and the flying pages, so pages only leave the
 * kiosk while its screen says it is printing.
 */
export function PrintLoopProvider({ children }: { children: ReactNode }) {
  const visible = usePageVisible();
  const index = usePhase(PHASE_STARTS, visible, LOOP_REST_MS);
  const paperSource = useRef<HTMLSpanElement>(null);
  const copyBlock = useRef<HTMLDivElement>(null);
  const kioskFrame = useRef<HTMLDivElement>(null);
  // Under reduced motion nothing plays: the kiosk rests on the screen a visitor walks up to.
  const reduceMotion = useReducedMotion();
  const phase = reduceMotion ? "scan" : PRINT_PHASES[index % PRINT_PHASES.length];
  const value = useMemo(() => ({ phase, paperSource, copyBlock, kioskFrame }), [phase]);

  return <PrintLoopContext.Provider value={value}>{children}</PrintLoopContext.Provider>;
}

/** The hero's print loop; only available inside <PrintLoopProvider>. */
export function usePrintLoop(): PrintLoop {
  const loop = useContext(PrintLoopContext);
  if (!loop) throw new Error("usePrintLoop must be used inside <PrintLoopProvider>");
  return loop;
}
