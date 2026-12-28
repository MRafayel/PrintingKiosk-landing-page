"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content/schema";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { usePageVisible } from "@/lib/use-page-visible";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How long each word stays before the next one rolls in. */
const HOLD_MS = 2400;

/**
 * The hero <h1>: "<before> <word> <after>", one part per line and sized
 * from the width of the copy column (its container), so the longest line
 * always fits. Screen readers and search engines get the sentence with its
 * first word; sighted visitors see the word roll through the list while
 * the headline is on screen. Under reduced motion the first word stays.
 */
export function HeroHeadline({ id, headline }: { id: string; headline: Content["hero"]["headline"] }) {
  const { before, words, after } = headline;
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref);
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const rolling = inView && pageVisible && !reduceMotion;

  useEffect(() => {
    if (!rolling) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % words.length), HOLD_MS);
    return () => window.clearInterval(timer);
  }, [rolling, words.length]);

  return (
    <h1 ref={ref} id={id} className="text-display text-[clamp(2.1rem,10.6cqi,4.75rem)]">
      <span className="sr-only">{`${before} ${words[0]} ${after}`}</span>
      <span aria-hidden="true">
        <span className="block">{before}</span>
        {/* The word has a line to itself, so no word in the list can change how the headline wraps.
            Clipped to that line, so the outgoing and incoming words pass through its edges. */}
        <span className="block">
          <span className="relative -my-[0.1em] flex overflow-clip py-[0.1em]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={words[index]}
                className="inline-block text-sky"
                initial={{ y: "85%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-85%", opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              >
                {words[index]}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>
        <span className="block">{after}</span>
      </span>
    </h1>
  );
}
