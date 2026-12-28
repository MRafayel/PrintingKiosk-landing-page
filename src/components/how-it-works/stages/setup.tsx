"use client";

import { motion } from "motion/react";
import { DoneMark, ScreenButton, ScreenTitle, TouchDot } from "@/components/mock/parts";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { cn } from "@/lib/cn";
import { SNAPPY_SPRING } from "@/lib/motion";
import type { Stage, StageScreenProps } from "./types";

/** Script: double-sided (1), a second copy (2), one page left out (3), on to payment (4). */
const TIMES = [1200, 2500, 3800, 5200] as const;

/** Where the fingertip rests in each phase, in the kiosk screen's design pixels. */
const TOUCHES = [
  { x: 150, y: 250 },
  { x: 163, y: 88 },
  { x: 188, y: 148 },
  { x: 134, y: 236 },
  { x: 110, y: 362 },
] as const;

const PAGE_COUNT = 4;
/** The page the script leaves out (zero-based). */
const SKIPPED_PAGE = 2;

function Kiosk({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.setup;
  const doubleSided = phase >= 1;
  const copies = phase >= 2 ? 2 : 1;
  const touch = TOUCHES[Math.min(phase, TOUCHES.length - 1)];

  return (
    <div className="relative flex h-full flex-col gap-[12px] px-[14px] pt-[24px] pb-[14px]">
      <ScreenTitle className="text-center text-[18px]">{copy.kioskTitle}</ScreenTitle>

      <div className="relative grid grid-cols-2 rounded-[12px] bg-ink/8 p-[3px] text-center text-[10.5px] font-bold">
        <motion.span
          className="absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[9px] bg-white shadow-card"
          animate={{ x: doubleSided ? "100%" : "0%" }}
          transition={SNAPPY_SPRING}
        />
        {copy.sides.map((side, index) => (
          <span
            key={side}
            className={cn(
              "relative py-[8px] transition-colors duration-200",
              (index === 1) === doubleSided ? "text-blue" : "text-ink/55",
            )}
          >
            {side}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-[12px] bg-white px-[11px] py-[8px] shadow-card">
        <span className="text-[11.5px] font-bold">{copy.copies}</span>
        <span className="flex items-center gap-[9px]">
          <span className="grid size-[24px] place-items-center rounded-full bg-ink/8 text-[12px] text-ink/50">
            <MinusIcon />
          </span>
          <motion.span
            key={copies}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={SNAPPY_SPRING}
            className="w-[14px] text-center text-[15px] font-extrabold text-navy tabular-nums"
          >
            {copies}
          </motion.span>
          <span className="grid size-[24px] place-items-center rounded-full bg-blue text-[12px] text-white">
            <PlusIcon />
          </span>
        </span>
      </div>

      <div className="rounded-[12px] bg-white p-[10px] shadow-card">
        <p className="mb-[8px] text-[9.5px] font-semibold text-ink/55">{copy.pagesHint}</p>
        <div className="grid grid-cols-4 gap-[7px]">
          {Array.from({ length: PAGE_COUNT }, (_, page) => {
            const skipped = page === SKIPPED_PAGE && phase >= 3;
            return (
              <motion.span
                key={page}
                animate={{ opacity: skipped ? 0.35 : 1, scale: skipped ? 0.92 : 1 }}
                transition={SNAPPY_SPRING}
                className={cn(
                  "relative flex aspect-[1/1.414] flex-col gap-[4px] rounded-[5px] border bg-white p-[5px]",
                  skipped ? "border-dashed border-ink/40" : "border-blue/50",
                )}
              >
                <span className="h-[3px] w-[60%] rounded-full bg-navy/70" />
                <span className="h-[2px] rounded-full bg-ink/15" />
                <span className="h-[2px] rounded-full bg-ink/15" />
                <span className="h-[2px] w-[70%] rounded-full bg-ink/15" />
                <span className="absolute right-[3px] bottom-[2px] text-[7px] font-bold text-ink/45">{page + 1}</span>
              </motion.span>
            );
          })}
        </div>
      </div>

      <div className="mt-auto">
        <ScreenButton pressed={phase >= 4}>{copy.next}</ScreenButton>
      </div>
      <TouchDot x={touch.x} y={touch.y} tap={phase} />
    </div>
  );
}

function Phone() {
  const copy = useContent().how.stage.setup;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[14px] px-[18px] text-center">
      <DoneMark size={46} />
      <p className="text-[13px] leading-snug font-bold text-navy">{copy.phoneNote}</p>
    </div>
  );
}

export const setupStage: Stage = { times: TIMES, focus: "kiosk", Phone, Kiosk };
