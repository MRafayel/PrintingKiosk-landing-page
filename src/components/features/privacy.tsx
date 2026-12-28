"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef } from "react";
import { CheckIcon, FileIcon, ShieldIcon, TrashIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { ARRIVE } from "@/lib/motion";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePhase } from "@/lib/use-phase";

/** Script: the file is checked (1), printed (2), then it is gone (3). */
const TIMES = [1300, 2700, 4100] as const;
const LOOP_REST_MS = 2400;

/**
 * The life of a file at the kiosk in four beats: it arrives, it is checked,
 * it is printed, it is deleted. Loops while on screen; under reduced motion
 * it rests on "deleted".
 */
export function Privacy() {
  const copy = useContent().features.privacy;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const pageVisible = usePageVisible();
  const phase = usePhase(TIMES, inView && pageVisible, LOOP_REST_MS);
  const deleted = phase >= 3;

  return (
    <div ref={ref} aria-hidden="true" className="flex h-24 w-full max-w-[17rem] items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        {deleted ? (
          <motion.p
            key="deleted"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={ARRIVE}
            className="flex items-center gap-2.5 rounded-full bg-accent-soft px-4 py-2.5 text-[0.9375rem] font-semibold text-accent-ink"
          >
            <TrashIcon className="text-[1.15em]" />
            {copy.deleted}
          </motion.p>
        ) : (
          <motion.div
            key="file"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, filter: "blur(8px)" }}
            transition={ARRIVE}
            className="flex w-full items-center gap-3 rounded-2xl bg-card p-3.5 shadow-lift"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-xl text-accent-ink">
              <FileIcon />
            </span>
            <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold">{copy.file}</span>
            <AnimatePresence mode="wait" initial={false}>
              {phase >= 1 ? (
                <motion.span
                  key={phase}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center gap-1 rounded-full bg-blue px-2.5 py-1 text-[0.75rem] font-semibold text-white"
                >
                  {phase === 1 ? <ShieldIcon /> : <CheckIcon />}
                  {phase === 1 ? copy.checked : copy.printed}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
