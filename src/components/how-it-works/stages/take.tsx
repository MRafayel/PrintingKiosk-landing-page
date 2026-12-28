"use client";

import { AnimatePresence, motion } from "motion/react";
import { DoneMark, FileRow, ScreenTitle } from "@/components/mock/parts";
import { PrinterIcon, TrashIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { ARRIVE, EASE_OUT_EXPO } from "@/lib/motion";
import type { Stage, StageScreenProps } from "./types";

/** Script: printing (0), the pages are out (1), the phone's files go (2), all gone (3). */
const TIMES = [3300, 4400, 5200] as const;
/** How long the bar takes to fill: the printing phase. */
const PRINT_SECONDS = 3.1;
/** Sheets that come out of the tray, and the pause between them. */
const SHEETS = 3;
const SHEET_GAP_SECONDS = 0.85;

function Kiosk({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.take;
  const done = phase >= 1;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-[16px] px-[16px] text-center">
      {done ? (
        <DoneMark size={76} />
      ) : (
        <span className="grid size-[76px] place-items-center rounded-full bg-sky text-[38px] text-blue">
          <PrinterIcon />
        </span>
      )}
      <ScreenTitle className="text-[19px]">{done ? copy.done : copy.printing}</ScreenTitle>
      {done ? (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...ARRIVE, delay: 0.25 }}
          className="text-[11px] font-semibold text-ink/60"
        >
          {copy.deleting}
        </motion.p>
      ) : (
        <span className="h-[9px] w-[150px] overflow-hidden rounded-full bg-blue/15">
          <motion.span
            className="block h-full origin-left rounded-full bg-blue"
            initial={{ scaleX: 0.03 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: PRINT_SECONDS, ease: "linear" }}
          />
        </span>
      )}
    </div>
  );
}

/** Printed sheets sliding out of the tray under the display, one after another. */
function Cabinet() {
  return (
    <span className="absolute top-[17px] right-[22px] h-[60px] w-[96px] overflow-hidden">
      {Array.from({ length: SHEETS }, (_, sheet) => (
        <motion.span
          key={sheet}
          className="absolute top-0 flex h-[52px] flex-col gap-[4px] rounded-b-[3px] bg-white p-[6px] shadow-card"
          style={{ left: 6 + sheet * 3, right: 6 - sheet * 3 + 4 }}
          initial={{ y: -56 }}
          animate={{ y: -18 + sheet * 5 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.3 + sheet * SHEET_GAP_SECONDS }}
        >
          <span className="mt-auto h-[2.5px] rounded-full bg-ink/15" />
          <span className="h-[2.5px] w-[70%] rounded-full bg-ink/15" />
        </motion.span>
      ))}
    </span>
  );
}

function Phone({ phase }: StageScreenProps) {
  const copy = useContent().how.stage.take;
  const [first, second] = useContent().how.stage.files;
  return (
    <div className="flex h-full flex-col gap-[10px] px-[13px] pt-[40px]">
      <ul className="flex flex-col gap-[7px]">
        <AnimatePresence>
          {phase < 2 ? <FileRow key={first.name} name={first.name} trailing={<DoneMark size={17} />} /> : null}
          {phase < 3 ? <FileRow key={second.name} name={second.name} trailing={<DoneMark size={17} />} /> : null}
        </AnimatePresence>
      </ul>
      {phase >= 3 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...ARRIVE, delay: 0.3 }}
          className="mt-[50px] flex flex-col items-center gap-[10px] text-center"
        >
          <span className="grid size-[46px] place-items-center rounded-full bg-sky text-[22px] text-blue">
            <TrashIcon />
          </span>
          <p className="text-[13px] font-bold text-navy">{copy.phoneNote}</p>
        </motion.div>
      ) : null}
    </div>
  );
}

export const takeStage: Stage = { times: TIMES, focus: "kiosk", Phone, Kiosk, Cabinet };
