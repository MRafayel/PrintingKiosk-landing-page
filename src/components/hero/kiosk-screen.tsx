"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { QrCode } from "@/components/mock/qr-code";
import { CheckIcon, FileIcon, PrinterIcon } from "@/components/ui/icons";
import type { Content } from "@/content/schema";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { usePrintPhase, type PrintPhase } from "./print-loop";

type ScreenCopy = Content["hero"]["screen"];

/** How long the progress bar takes to fill: the length of the printing phase. */
const PRINT_SECONDS = 4;

function Title({ children }: { children: ReactNode }) {
  return (
    <p className="text-center text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] text-balance text-navy">
      {children}
    </p>
  );
}

function Printing({ screen }: { screen: ScreenCopy }) {
  return (
    <>
      <span className="grid size-[120px] place-items-center rounded-full bg-sky text-[58px] text-blue">
        <PrinterIcon />
      </span>
      <Title>{screen.printingTitle}</Title>
      <span className="h-[14px] w-[190px] overflow-hidden rounded-full bg-blue/15">
        <motion.span
          className="block h-full origin-left rounded-full bg-blue"
          initial={{ scaleX: 0.04 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: PRINT_SECONDS, ease: "linear" }}
        />
      </span>
    </>
  );
}

function Done({ screen }: { screen: ScreenCopy }) {
  return (
    <>
      <motion.span
        className="grid size-[130px] place-items-center rounded-full bg-blue text-[72px] text-white"
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      >
        <CheckIcon />
      </motion.span>
      <Title>{screen.doneTitle}</Title>
    </>
  );
}

function Scan({ screen }: { screen: ScreenCopy }) {
  return (
    <>
      <Title>{screen.scanTitle}</Title>
      <span className="relative rounded-[22px] bg-white p-[14px] shadow-card">
        <QrCode className="size-[170px] text-navy" />
        <span
          aria-hidden="true"
          className="absolute inset-x-[10px] top-[12px] h-[3px] animate-sweep rounded-full bg-blue shadow-[0_0_14px_2px_rgb(6_105_183/0.6)] [--sweep-distance:172px]"
        />
      </span>
    </>
  );
}

function Arriving({ screen }: { screen: ScreenCopy }) {
  return (
    <>
      <Title>{screen.arrivingTitle}</Title>
      <ul className="flex w-full flex-col gap-[12px]">
        {screen.files.map((file, index) => (
          <motion.li
            key={file}
            className="flex items-center gap-[10px] rounded-[18px] bg-white px-[14px] py-[14px] shadow-card"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.25 + index * 0.9 }}
          >
            <span className="text-[26px] text-blue">
              <FileIcon />
            </span>
            <span className="min-w-0 flex-1 truncate text-[17px] font-bold text-ink">{file}</span>
            <motion.span
              className="grid size-[26px] shrink-0 place-items-center rounded-full bg-blue text-[15px] text-white"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO, delay: 0.85 + index * 0.9 }}
            >
              <CheckIcon />
            </motion.span>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

const SCREENS: Record<PrintPhase, (props: { screen: ScreenCopy }) => ReactNode> = {
  printing: Printing,
  done: Done,
  scan: Scan,
  arriving: Arriving,
};

/**
 * What the kiosk's display shows in the hero picture, drawn at 270 x 480
 * and mapped onto the photographed screen by the stage. It follows the
 * hero's print loop, one screen per phase.
 */
export function KioskScreen({ screen }: { screen: ScreenCopy }) {
  const phase = usePrintPhase();
  const Screen = SCREENS[phase];

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#edf2f7]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={phase}
          className="absolute inset-0 flex flex-col items-center justify-center gap-[26px] px-[22px]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        >
          <Screen screen={screen} />
        </motion.div>
      </AnimatePresence>
      {/* The glass: a soft reflection across the top corner. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.5)_0%,transparent_32%)] mix-blend-soft-light"
      />
    </div>
  );
}
