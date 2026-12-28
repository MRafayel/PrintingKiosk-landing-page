"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How far below its place content starts as it arrives, and how far above it ends as it leaves, in px. */
const ARRIVE_FROM_PX = 40;
const LEAVE_TO_PX = -24;
/** The content has fully arrived once its top is this far down the viewport (0 top, 1 bottom)… */
const ARRIVED_AT = 0.62;
/** …and starts to leave once its bottom is this far down it. */
const LEAVING_FROM = 0.38;

/** Eases the ends of a 0–1 progress, so the fade neither starts nor stops abruptly. */
function soften(progress: MotionValue<number>): number {
  const value = progress.get();
  return value * value * (3 - 2 * value);
}

interface ScrollFadeProps {
  /** Fade and rise in as the content scrolls into view. Off for what is on screen when the page opens. */
  arrive?: boolean;
  /** Fade and drift up as the content scrolls out of view. */
  leave?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Ties a section's content to the scroll: it fades and rises into place as
 * it comes up from the bottom of the viewport, and fades away as it goes
 * out at the top, so one section hands over to the next instead of being
 * cut off. The effect follows the scroll position exactly: scroll back and
 * it plays in reverse.
 *
 * Nothing is hidden in the server's HTML or under reduced motion.
 */
export function ScrollFade({ arrive = true, leave = true, className, children }: ScrollFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress: arriving } = useScroll({ target: ref, offset: ["start end", `start ${ARRIVED_AT}`] });
  const { scrollYProgress: leaving } = useScroll({ target: ref, offset: [`end ${LEAVING_FROM}`, "end start"] });
  const opacity = useTransform(() => (arrive ? soften(arriving) : 1) * (leave ? 1 - soften(leaving) : 1));
  const y = useTransform(
    () => (arrive ? (1 - soften(arriving)) * ARRIVE_FROM_PX : 0) + (leave ? soften(leaving) * LEAVE_TO_PX : 0),
  );

  return (
    <motion.div ref={ref} className={className} style={hydrated && !reduceMotion ? { opacity, y } : undefined}>
      {children}
    </motion.div>
  );
}
