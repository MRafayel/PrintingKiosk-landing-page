"use client";

import { motion } from "motion/react";
import { DoneMark, FileRow, ScreenTitle } from "@/components/mock/parts";
import { ContactlessIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { ARRIVE, EASE_OUT_EXPO } from "@/lib/motion";
import type { Stage, StageScreenProps } from "./types";

/** Script: the kiosk asks for the card (1), the card taps (2), paid (3), the receipt reaches the phone (4). */
const TIMES = [1000, 2300, 3700, 5000] as const;

function Kiosk({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.pay;
  const [first, second] = useContent().how.stage.files;
  const paid = phase >= 3;
  return (
    <div className="flex h-full flex-col gap-[12px] px-[14px] pt-[26px] pb-[16px]">
      <ScreenTitle className="text-center text-[19px]">{paid ? copy.thanks : copy.kioskTitle}</ScreenTitle>
      <div className="rounded-[12px] bg-white p-[11px] shadow-card">
        {[first.name, second.name].map((name) => (
          <p key={name} className="flex justify-between py-[3px] text-[10.5px] font-semibold text-ink/65">
            <span>{name}</span>
            <span className="h-[8px] w-[34px] self-center rounded-full bg-ink/10" />
          </p>
        ))}
        <p className="mt-[7px] flex items-center justify-between border-t border-ink/10 pt-[8px] text-[13px] font-extrabold text-navy">
          {copy.total}
          <span className="h-[12px] w-[56px] rounded-full bg-blue/25" />
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-[10px] text-center">
        {paid ? (
          <DoneMark size={58} />
        ) : (
          <motion.span
            className="relative grid size-[58px] place-items-center rounded-full bg-sky text-[30px] text-blue"
            animate={{ opacity: phase >= 1 ? 1 : 0.4 }}
          >
            <ContactlessIcon />
            {phase >= 1 ? (
              <span className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-blue idle-pause" />
            ) : null}
          </motion.span>
        )}
        <p className="max-w-[150px] text-[11.5px] leading-snug font-bold text-ink/75">
          {paid ? copy.receipt : copy.tap}
        </p>
      </div>
    </div>
  );
}

/** The card arriving at the terminal under the display. */
function Cabinet({ phase }: StageScreenProps) {
  const tapping = phase >= 2;
  return (
    <motion.span
      className="absolute top-[2px] left-[20px] flex h-[34px] w-[54px] flex-col justify-between rounded-[6px] bg-[linear-gradient(135deg,#2b95e6,#0669b7)] p-[5px] shadow-lift"
      initial={{ x: -70, y: 40, rotate: -18, opacity: 0 }}
      animate={
        tapping
          ? { x: 0, y: phase >= 3 ? 26 : 0, rotate: -6, opacity: phase >= 3 ? 0 : 1 }
          : { x: -70, y: 40, rotate: -18, opacity: 0 }
      }
      transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
    >
      <span className="h-[7px] w-[10px] rounded-[2px] bg-white/80" />
      <span className="h-[3px] w-[30px] rounded-full bg-white/60" />
    </motion.span>
  );
}

function Phone({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.pay;
  const [first, second] = useContent().how.stage.files;
  return (
    <div className="flex h-full flex-col gap-[10px] px-[13px] pt-[40px]">
      <ul className="flex flex-col gap-[7px] opacity-60">
        <FileRow name={first.name} trailing={<DoneMark size={17} />} />
        <FileRow name={second.name} trailing={<DoneMark size={17} />} />
      </ul>
      {phase >= 4 ? (
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ARRIVE}
          className="mt-auto mb-[14px] flex flex-col gap-[8px] rounded-[14px] bg-white p-[11px] shadow-lift"
        >
          <p className="text-[11.5px] font-extrabold text-navy">{copy.receipt}</p>
          <span className="h-[5px] w-[80%] rounded-full bg-ink/10" />
          <span className="h-[5px] w-[55%] rounded-full bg-ink/10" />
          <span className="mt-[3px] flex h-[28px] items-center justify-center rounded-[9px] bg-blue text-[10.5px] font-bold text-white">
            {copy.download}
          </span>
        </motion.div>
      ) : null}
    </div>
  );
}

export const payStage: Stage = { times: TIMES, focus: "kiosk", Phone, Kiosk, Cabinet };
