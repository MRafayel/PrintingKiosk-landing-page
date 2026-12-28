"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { KIOSK_SIZE, KioskFrame } from "@/components/mock/kiosk-frame";
import { PHONE_SIZE, PhoneFrame } from "@/components/mock/phone-frame";
import { useContent } from "@/content/content-provider";
import { cn } from "@/lib/cn";
import { usePhase } from "@/lib/use-phase";
import type { Stage } from "./stages";

/**
 * The scene is drawn at one of two fixed sizes and scaled to its panel:
 * both devices side by side, or (on narrow panels) only the device the
 * step is about. Positions are in those design pixels.
 */
export const STAGE_LAYOUT = {
  wide: { width: 600, height: 552, phone: { left: 34, top: 70 }, kiosk: { left: 318, top: 42 } },
  narrow: { width: 300, height: 552, phone: { left: 52, top: 70 }, kiosk: { left: 30, top: 42 } },
} as const;

/**
 * The kiosk's cabinet under its display, with the card terminal and the
 * paper tray. Taller than the room left for it, so it runs off the bottom
 * of the scene like the rest of the kiosk would.
 */
const CABINET = { height: 130, overhang: 14, gap: 8 } as const;

function DeviceLabel({ children, left, width }: { children: ReactNode; left: number; width: number }) {
  return (
    <p
      className="absolute top-[14px] text-center text-[10px] font-semibold tracking-[0.14em] text-white/55 uppercase"
      style={{ left, width }}
    >
      {children}
    </p>
  );
}

/** Fades a screen's content in each time the step changes. */
function ScreenContent({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

interface StagePlayerProps {
  stage: Stage;
  /** Plays the script while true; rewinds it when it turns false. */
  playing: boolean;
  /** Show only the device the step is about. */
  narrow: boolean;
}

/**
 * Plays one stage: runs its script and draws the phone, the kiosk's
 * display and the cabinet under it, all reading the same phase. Mount it
 * with a new `key` to play a stage from the start.
 */
export function StagePlayer({ stage, playing, narrow }: StagePlayerProps) {
  const stageCopy = useContent().how.stage;
  const phase = usePhase(stage.times, playing);
  const layout = narrow ? STAGE_LAYOUT.narrow : STAGE_LAYOUT.wide;
  const showPhone = !narrow || stage.focus === "phone";
  const showKiosk = !narrow || stage.focus === "kiosk";
  const { Phone, Kiosk, Cabinet } = stage;

  return (
    <>
      {showPhone ? (
        <>
          <DeviceLabel left={layout.phone.left} width={PHONE_SIZE.width}>
            {stageCopy.phoneName}
          </DeviceLabel>
          <PhoneFrame
            label={stageCopy.phoneName}
            className={cn("absolute", !narrow && "-rotate-3")}
            position={layout.phone}
          >
            <ScreenContent>
              <Phone phase={phase} />
            </ScreenContent>
          </PhoneFrame>
        </>
      ) : null}
      {showKiosk ? (
        <>
          <DeviceLabel left={layout.kiosk.left} width={KIOSK_SIZE.width}>
            {stageCopy.kioskName}
          </DeviceLabel>
          <div
            aria-hidden="true"
            className="absolute"
            style={{
              left: layout.kiosk.left - CABINET.overhang,
              top: layout.kiosk.top + KIOSK_SIZE.height + CABINET.gap,
              width: KIOSK_SIZE.width + CABINET.overhang * 2,
              height: CABINET.height,
            }}
          >
            <span className="absolute inset-0 rounded-t-[16px] bg-[linear-gradient(#1b2530,#0c1218)] ring-1 ring-white/10" />
            <span className="absolute top-[12px] left-[18px] flex h-[44px] w-[58px] flex-col gap-[4px] rounded-[7px] bg-[#27323f] p-[6px] ring-1 ring-white/10">
              <span className="h-[12px] rounded-[2px] bg-[#0c1218]" />
              <span className="grid flex-1 grid-cols-3 gap-[2px]">
                {Array.from({ length: 6 }, (_, key) => (
                  <span key={key} className="rounded-[1px] bg-white/15" />
                ))}
              </span>
            </span>
            <span className="absolute top-[13px] right-[18px] h-[7px] w-[104px] rounded-full bg-black shadow-[inset_0_1px_2px_rgb(0_0_0/0.9),0_1px_0_rgb(255_255_255/0.08)]" />
            {Cabinet ? <Cabinet phase={phase} /> : null}
          </div>
          <KioskFrame label={stageCopy.kioskName} className="absolute" position={layout.kiosk}>
            <ScreenContent>
              <Kiosk phase={phase} />
            </ScreenContent>
          </KioskFrame>
        </>
      ) : null}
    </>
  );
}
