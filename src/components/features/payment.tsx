"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { CheckIcon, ContactlessIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { EASE_OUT_EXPO, SNAPPY_SPRING } from "@/lib/motion";
import { usePageVisible } from "@/lib/use-page-visible";
import { usePhase } from "@/lib/use-phase";

/** Script: the card reaches the terminal and is read (1), the payment is accepted (2), the receipt comes out (3). */
const TIMES = [900, 2900, 3900] as const;
const LOOP_REST_MS = 2600;
/** The contactless field: how many waves leave the terminal while it reads the card, and how they are spaced. */
const WAVES = [0, 1, 2] as const;
const WAVE_SECONDS = 1.2;
const WAVE_GAP_SECONDS = 0.3;
/** How long the card takes to reach the terminal. The first wave leaves just after it has come to rest there. */
const CARD_TRAVEL_SECONDS = 0.6;
const FIRST_WAVE_SECONDS = CARD_TRAVEL_SECONDS + 0.08;

/**
 * A card held to the terminal: waves spread from the terminal while it
 * reads the card, one wider flash says the payment went through, the
 * terminal shows a tick, and a receipt follows. Loops while on screen;
 * under reduced motion it rests on the receipt.
 */
export function Payment() {
  const copy = useContent().features.payment;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const pageVisible = usePageVisible();
  const phase = usePhase(TIMES, inView && pageVisible, LOOP_REST_MS);
  const reading = phase === 1;
  const paid = phase >= 2;

  return (
    <div ref={ref} aria-hidden="true" className="relative flex h-36 w-full max-w-[17rem] items-center justify-center">
      {/* The terminal. */}
      <div className="relative z-10 flex h-28 w-20 -translate-x-5 flex-col items-center gap-2 rounded-2xl bg-navy p-2.5 shadow-lift">
        <span className="grid h-12 w-full place-items-center rounded-lg bg-white/10 text-2xl text-white">
          <motion.span
            key={String(paid)}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SNAPPY_SPRING}
          >
            {paid ? <CheckIcon className="text-[#8ccbff]" /> : <ContactlessIcon />}
          </motion.span>
        </span>
        <span className="grid w-full flex-1 grid-cols-3 gap-1">
          {Array.from({ length: 9 }, (_, key) => (
            <span key={key} className="rounded-[3px] bg-white/14" />
          ))}
        </span>
      </div>

      {/* The card. */}
      <motion.span
        className="absolute top-1/2 left-1/2 z-20 -mt-7 flex h-14 w-[5.5rem] flex-col justify-between rounded-xl bg-[linear-gradient(135deg,#2b95e6,#0669b7)] p-2.5 shadow-lift"
        initial={false}
        animate={
          reading
            ? { x: -64, y: -22, rotate: -8, opacity: 1 }
            : { x: -168, y: 26, rotate: -20, opacity: phase === 0 ? 1 : 0 }
        }
        transition={{ duration: CARD_TRAVEL_SECONDS, ease: EASE_OUT_EXPO }}
      >
        <span className="h-2.5 w-4 rounded-[3px] bg-white/80" />
        <span className="h-1 w-12 rounded-full bg-white/60" />
      </motion.span>

      {/* The contactless field: centred on the terminal's screen, which the card covers while it is held
          there, and drawn in front of the card. */}
      <span className="pointer-events-none absolute top-1/2 left-1/2 z-30 size-12 -translate-x-[calc(50%+1.25rem)] -translate-y-[calc(50%+1.375rem)]">
        {reading
          ? WAVES.map((wave) => (
              <motion.span
                key={wave}
                className="absolute inset-0 rounded-full border-[2.5px] border-[#cfe8ff] shadow-[0_0_0.5rem_rgb(43_149_230/0.55)]"
                initial={{ scale: 0.4, opacity: 0 }}
                // Each wave starts from nothing: while it waits its turn it shows its first keyframe,
                // so a first keyframe that was already visible put a ring on screen before the card arrived.
                animate={{ scale: [0.4, 0.55, 2.2], opacity: [0, 0.95, 0] }}
                transition={{
                  duration: WAVE_SECONDS,
                  times: [0, 0.12, 1],
                  ease: "easeOut",
                  delay: FIRST_WAVE_SECONDS + wave * WAVE_GAP_SECONDS,
                  repeat: Infinity,
                }}
              />
            ))
          : null}
        {/* Accepted: one wider, brighter flash. */}
        {phase === 2 ? (
          <motion.span
            className="absolute inset-0 rounded-full bg-[#cfe8ff]"
            initial={{ scale: 0.5, opacity: 0.75 }}
            animate={{ scale: 2.8, opacity: 0 }}
            transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
          />
        ) : null}
      </span>

      {/* The receipt. */}
      <motion.div
        className="absolute top-1/2 left-1/2 flex w-[6.75rem] flex-col gap-1.5 rounded-xl bg-card p-3 shadow-lift"
        initial={false}
        animate={
          phase >= 3 ? { x: 30, y: "-50%", opacity: 1, rotate: 4 } : { x: -20, y: "-50%", opacity: 0, rotate: 0 }
        }
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <span className="flex items-center gap-1 text-[0.75rem] font-bold text-accent-ink">
          <CheckIcon />
          {copy.paid}
        </span>
        <span className="h-1 rounded-full bg-fg/10" />
        <span className="h-1 w-2/3 rounded-full bg-fg/10" />
        <span className="mt-1 text-[0.6875rem] font-semibold text-faint">{copy.receipt}</span>
      </motion.div>
    </div>
  );
}
