"use client";

import { motion } from "motion/react";
import { QrCode } from "@/components/mock/qr-code";
import { ScreenButton, ScreenTitle } from "@/components/mock/parts";
import { UploadIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { ARRIVE } from "@/lib/motion";
import type { Stage, StageScreenProps } from "./types";

/** Script: the camera finds the code (1), locks on (2), the link is tapped (3). */
const TIMES = [1300, 2700, 4300] as const;

function Kiosk() {
  const copy = useContent().how.stage.scan;
  return (
    <div className="flex h-full flex-col items-center gap-[16px] px-[16px] pt-[30px]">
      <ScreenTitle className="text-center text-[19px]">{copy.kioskTitle}</ScreenTitle>
      <span className="relative rounded-[18px] bg-white p-[12px] shadow-card">
        <QrCode className="size-[136px] text-navy" />
        <span className="absolute -inset-[5px] animate-pulse-ring rounded-[22px] border-2 border-blue idle-pause" />
      </span>
      <ol className="mt-auto flex w-full flex-col gap-[6px] pb-[18px]">
        {copy.hints.map((hint, index) => (
          <li key={hint} className="flex items-center gap-[8px] text-[11px] font-semibold text-ink/70">
            <span className="grid size-[18px] place-items-center rounded-full bg-blue/12 text-[9.5px] font-extrabold text-blue">
              {index + 1}
            </span>
            {hint}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The four corner brackets of a camera's viewfinder. */
function Viewfinder({ locked }: { locked: boolean }) {
  return (
    <motion.span
      className="absolute inset-0"
      animate={{ scale: locked ? 0.9 : 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
    >
      {(
        [
          "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[10px]",
          "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[10px]",
          "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[10px]",
          "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-[10px]",
        ] as const
      ).map((corner) => (
        <span
          key={corner}
          className={`absolute size-[22px] transition-colors duration-300 ${corner} ${locked ? "border-[#8ccbff]" : "border-white"}`}
        />
      ))}
    </motion.span>
  );
}

function Phone({ phase }: StageScreenProps) {
  const { scan: copy, choose } = useContent().how.stage;
  const found = phase >= 2;
  return (
    <div className="relative flex h-full flex-col items-center bg-[#0d1722]">
      {/* What the camera sees: the kiosk's code, drifting into frame. */}
      <motion.div
        className="relative mt-[104px] grid size-[118px] place-items-center"
        initial={{ x: 26, y: 18, rotate: 7 }}
        animate={phase >= 1 ? { x: 0, y: 0, rotate: 0 } : { x: 26, y: 18, rotate: 7 }}
        transition={{ duration: 1.1, ease: [0.37, 0, 0.63, 1] }}
      >
        <span className="rounded-[8px] bg-white p-[7px]">
          <QrCode className="size-[78px] text-navy" />
        </span>
      </motion.div>
      <span className="absolute top-[94px] left-1/2 size-[138px] -translate-x-1/2">
        <Viewfinder locked={found} />
      </span>
      {found ? (
        <motion.span
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: phase >= 3 ? 0.94 : 1 }}
          transition={ARRIVE}
          className="mt-[34px] flex items-center gap-[6px] rounded-full bg-white px-[12px] py-[7px] text-[11px] font-bold text-navy shadow-lift"
        >
          <span className="size-[7px] rounded-full bg-blue" />
          {copy.found}
        </motion.span>
      ) : null}
      {/* The tap: the upload page opens, ready for the next step. */}
      <motion.div
        className="absolute inset-0 flex flex-col gap-[12px] bg-[#f4f9fd] px-[13px] pt-[40px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 3 ? 1 : 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        <ScreenTitle className="text-[15px]">{choose.phoneTitle}</ScreenTitle>
        <ScreenButton>
          <UploadIcon className="mr-[6px] text-[14px]" />
          {choose.button}
        </ScreenButton>
      </motion.div>
    </div>
  );
}

export const scanStage: Stage = { times: TIMES, focus: "phone", Phone, Kiosk };
