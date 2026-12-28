"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/content/content-provider";
import { kioskLanguages } from "@/content/site";
import { cn } from "@/lib/cn";
import { hapticTap } from "@/lib/haptics";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { usePageVisible } from "@/lib/use-page-visible";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How long each language shows before the next, until the visitor picks one. */
const HOLD_MS = 2600;

/**
 * The kiosk's welcome in its three languages. It cycles by itself while on
 * screen; once the visitor picks a language it stays on that one.
 */
export function Languages() {
  const copy = useContent().features.languages;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(false);
  const cycling = inView && pageVisible && !picked && !reduceMotion;

  useEffect(() => {
    if (!cycling) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % kioskLanguages.length), HOLD_MS);
    return () => window.clearInterval(timer);
  }, [cycling]);

  const option = kioskLanguages[index];

  return (
    <div ref={ref} className="flex w-full max-w-[18rem] flex-col items-center gap-4">
      <div
        aria-hidden="true"
        lang={option.code}
        className="flex h-[6.75rem] w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-card px-4 shadow-lift"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={option.code}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-center gap-2.5"
          >
            <p className="text-center text-lg font-bold tracking-[-0.02em] text-navy">{option.sample}</p>
            <span className="rounded-full bg-blue px-4 py-1.5 text-[0.8125rem] font-semibold text-white">
              {option.action}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
      <div role="group" aria-label={copy.label} className="flex gap-1.5">
        {kioskLanguages.map((item, itemIndex) => {
          const selected = itemIndex === index;
          return (
            <button
              key={item.code}
              type="button"
              lang={item.code}
              aria-pressed={selected}
              onClick={() => {
                if (!selected) hapticTap();
                setIndex(itemIndex);
                setPicked(true);
              }}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1.5 text-[0.8125rem] font-semibold transition-[background-color,color,scale] duration-200 active:scale-95",
                selected ? "bg-blue text-white" : "bg-fg/7 text-muted hover:bg-fg/12 hover:text-fg",
              )}
            >
              {item.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
