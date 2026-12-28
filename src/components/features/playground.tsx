"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { cn } from "@/lib/cn";
import { plural } from "@/lib/format";
import { hapticTap } from "@/lib/haptics";
import { SNAPPY_SPRING } from "@/lib/motion";

/** Pages of the sample document the playground prints, and the most copies it offers. */
const PAGES = 6;
const MAX_COPIES = 4;

/** One printed sheet; a two-sided one shows the corner of its back turned over. */
function Sheet({ doubleSided, depth }: { doubleSided: boolean; depth: number }) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, y: -16, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.9 }}
      transition={{ ...SNAPPY_SPRING, delay: depth * 0.03 }}
      className="relative -mt-[4.3rem] flex h-[4.95rem] w-14 flex-col gap-1 rounded-[3px] border border-ink/10 bg-white p-1.5 shadow-card first:mt-0"
    >
      <span className="h-1 w-3/5 rounded-full bg-navy/70" />
      <span className="h-0.5 rounded-full bg-ink/15" />
      <span className="h-0.5 rounded-full bg-ink/15" />
      <span className="h-0.5 w-2/3 rounded-full bg-ink/15" />
      {doubleSided ? (
        <span className="absolute right-0 bottom-0 size-3.5 rounded-tl-[3px] bg-[linear-gradient(135deg,#0669b7_50%,#9fd0f7_50%)]" />
      ) : null}
    </motion.span>
  );
}

/**
 * A working model of the kiosk's print settings: choose the sides and the
 * number of copies and watch the stacks of sheets change, with the same
 * arithmetic and the same "fewer sheets" line the kiosk shows. On a phone
 * each change gives a short tap (see `hapticTap`).
 */
export function Playground() {
  const copy = useContent().features.playground;
  const [doubleSided, setDoubleSided] = useState(false);
  const [copies, setCopies] = useState(1);
  const sheetsPerCopy = doubleSided ? Math.ceil(PAGES / 2) : PAGES;
  const sheets = sheetsPerCopy * copies;
  const saved = (PAGES - Math.ceil(PAGES / 2)) * copies;

  return (
    <div className="grid w-full gap-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:items-center">
      <div className="flex flex-col gap-4">
        <fieldset>
          <legend className="mb-2 text-[0.8125rem] font-semibold text-muted">{copy.sidesLabel}</legend>
          <div className="relative grid grid-cols-2 rounded-xl bg-fg/7 p-1">
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-card shadow-card"
              animate={{ x: doubleSided ? "100%" : "0%" }}
              transition={SNAPPY_SPRING}
            />
            {copy.sides.map((side, index) => {
              const selected = (index === 1) === doubleSided;
              return (
                <button
                  key={side}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (!selected) hapticTap();
                    setDoubleSided(index === 1);
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-lg py-2.5 text-[0.8125rem] font-semibold transition-colors duration-200",
                    selected ? "text-accent-ink" : "text-muted hover:text-fg",
                  )}
                >
                  {side}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-center justify-between rounded-xl bg-card px-4 py-2.5 shadow-card">
          <span className="text-[0.875rem] font-semibold">{copy.copiesLabel}</span>
          <span className="flex items-center gap-3">
            <button
              type="button"
              aria-label={copy.fewer}
              disabled={copies <= 1}
              onClick={() => {
                hapticTap();
                setCopies((count) => count - 1);
              }}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-fg/7 text-fg transition-[background-color,scale] duration-200 hover:bg-fg/12 active:scale-90 disabled:cursor-default disabled:opacity-35"
            >
              <MinusIcon />
            </button>
            <output aria-live="polite" className="w-4 text-center text-lg font-bold tabular-nums">
              {copies}
            </output>
            <button
              type="button"
              aria-label={copy.more}
              disabled={copies >= MAX_COPIES}
              onClick={() => {
                hapticTap();
                setCopies((count) => count + 1);
              }}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-blue text-white transition-[background-color,scale] duration-200 hover:bg-blue-deep active:scale-90 disabled:cursor-default disabled:opacity-35"
            >
              <PlusIcon />
            </button>
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        <div aria-hidden="true" className="flex min-h-[8.75rem] items-end justify-center gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {Array.from({ length: copies }, (_, stack) => (
              <motion.div
                key={stack}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={SNAPPY_SPRING}
                className="flex flex-col"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {Array.from({ length: sheetsPerCopy }, (_, sheet) => (
                    <Sheet key={sheet} doubleSided={doubleSided} depth={sheet} />
                  ))}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="text-center" aria-live="polite">
          <p className="text-[0.9375rem] font-semibold">
            {plural(PAGES, copy.pages)} × {plural(copies, copy.copies)} ={" "}
            <span className="text-accent-ink">{plural(sheets, copy.sheets)}</span>
          </p>
          <p
            className={cn(
              "mt-1 text-[0.8125rem] text-faint transition-opacity duration-300",
              doubleSided ? "opacity-100" : "opacity-0",
            )}
          >
            {plural(saved, copy.saved)}
          </p>
        </div>
      </div>
    </div>
  );
}
