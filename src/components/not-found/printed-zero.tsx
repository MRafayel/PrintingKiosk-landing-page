"use client";

import { motion } from "motion/react";
import { EASE_IN_OUT_SINE } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * One sheet's turn, in seconds from its start: the sheet is fed out of the
 * slot, the zero is printed on it, the finished "404" is left to be read,
 * and the sheet drops away.
 */
const FED_SECONDS = 1.16;
const PRINTED_SECONDS = 3.48;
const DROPS_SECONDS = 4.26;
const TURN_SECONDS = 5.3;
/** The same moments as shares of the turn, which is how the animation takes them. */
const FED_AT = FED_SECONDS / TURN_SECONDS;
const PRINTED_AT = PRINTED_SECONDS / TURN_SECONDS;
const DROPS_AT = DROPS_SECONDS / TURN_SECONDS;

/**
 * The sheet, in `em` of the digits: A4 in proportion, and large enough for
 * a zero the same size as the fours beside it to sit on it with a margin.
 */
const SHEET = { width: "0.8em", height: "1.13em" } as const;
/** How far the print head travels: the height of the sheet, less its own thickness. */
const HEAD_TRAVEL = "1.11em";

/**
 * The zero of "404" as a sheet of paper that the page prints in front of
 * you. A blank sheet feeds down out of a slot; a print head crosses it from
 * top to bottom and the "0" appears behind it, in ink; the number stands
 * complete for a moment; then the sheet drops away and the next one comes.
 * Under reduced motion one finished sheet simply hangs there.
 *
 * Sized in `em`, so it follows the size of the digits beside it. The zero
 * is the same size as they are and sits on their line: the sheet is
 * centred on the row, and the zero is centred on the sheet.
 */
export function PrintedZero() {
  const reduceMotion = useReducedMotion();
  const turn = { duration: TURN_SECONDS, repeat: Infinity, repeatDelay: 0.3 } as const;
  // The head and the ink share one clock, so the "0" is uncovered exactly where the head has passed.
  const printing = { ...turn, times: [0, FED_AT, PRINTED_AT, 1], ease: "linear" as const };

  return (
    <span className="relative block" style={SHEET}>
      {/* The slot the sheets come out of. */}
      <span className="absolute inset-x-[-0.05em] top-[-0.035em] z-10 h-[0.04em] rounded-full bg-black/55 shadow-[0_0.01em_0_rgb(255_255_255/0.18)]" />
      {/* Clipped at the slot, open below it, so a sheet appears from the slot and falls out of the bottom. */}
      <span className="absolute inset-0 [clip-path:inset(0_-60%_-90%_-60%)]">
        <motion.span
          className="absolute inset-0 block origin-top overflow-hidden rounded-[0.02em] bg-white shadow-[0_0.03em_0.08em_-0.02em_rgb(2_20_36/0.6)]"
          // Starts inside the slot. (`initial={false}` would start it on the last keyframe and never move it.)
          initial={{ y: "-103%", rotate: 0, opacity: 1 }}
          animate={
            reduceMotion
              ? { y: "0%", rotate: 0, opacity: 1 }
              : { y: ["-103%", "0%", "0%", "24%"], rotate: [0, 0, 0, 9], opacity: [1, 1, 1, 0] }
          }
          transition={
            reduceMotion ? { duration: 0 } : { ...turn, times: [0, FED_AT, DROPS_AT, 1], ease: EASE_IN_OUT_SINE }
          }
        >
          {/* The printed zero: uncovered from the top down as the head passes. */}
          <motion.span
            className="absolute inset-0 grid place-items-center leading-none text-ink"
            initial={{ clipPath: reduceMotion ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)" }}
            animate={
              reduceMotion
                ? { clipPath: "inset(0 0 0% 0)" }
                : { clipPath: ["inset(0 0 100% 0)", "inset(0 0 100% 0)", "inset(0 0 0% 0)", "inset(0 0 0% 0)"] }
            }
            transition={reduceMotion ? { duration: 0 } : printing}
          >
            0
          </motion.span>
          {/* The print head. */}
          {reduceMotion ? null : (
            <motion.span
              className="absolute inset-x-0 top-0 h-[0.02em] bg-blue shadow-[0_0_0.05em_0.01em_rgb(6_105_183/0.55)]"
              animate={{ y: ["0em", "0em", HEAD_TRAVEL, HEAD_TRAVEL], opacity: [0, 1, 1, 0] }}
              transition={{ ...turn, times: [0, FED_AT, PRINTED_AT, PRINTED_AT + 0.04], ease: "linear" }}
            />
          )}
        </motion.span>
      </span>
    </span>
  );
}
