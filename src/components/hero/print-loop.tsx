"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePhase } from "@/lib/use-phase";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** What the kiosk in the hero is doing right now. The loop starts on "scan". */
export const PRINT_PHASES = ["scan", "arriving", "printing", "done"] as const;
export type PrintPhase = (typeof PRINT_PHASES)[number];

/** When each later phase starts, in ms from the top of the loop, and the rest before it repeats. */
const PHASE_STARTS = [3600, 7200, 11400] as const;
const LOOP_REST_MS = 3200;

const PrintLoopContext = createContext<PrintPhase | null>(null);

/**
 * Runs the story the kiosk's screen tells in the hero: scan, files arrive,
 * print, take. Under reduced motion nothing plays and the kiosk rests on
 * the screen a visitor walks up to.
 */
export function PrintLoopProvider({ children }: { children: ReactNode }) {
  const visible = usePageVisible();
  const index = usePhase(PHASE_STARTS, visible, LOOP_REST_MS);
  const reduceMotion = useReducedMotion();
  const phase = reduceMotion ? "scan" : PRINT_PHASES[index % PRINT_PHASES.length];

  return <PrintLoopContext.Provider value={phase}>{children}</PrintLoopContext.Provider>;
}

/** The phase of the hero's print loop; only available inside <PrintLoopProvider>. */
export function usePrintPhase(): PrintPhase {
  const phase = useContext(PrintLoopContext);
  if (!phase) throw new Error("usePrintPhase must be used inside <PrintLoopProvider>");
  return phase;
}
