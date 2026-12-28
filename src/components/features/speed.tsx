"use client";

import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/content/content-provider";
import { usePageVisible } from "@/lib/use-page-visible";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** The minute the dial stands for, and how long one lap of it takes on the page. */
const SECONDS_SHOWN = 60;
const LAP_SECONDS = 9;
/** Pause on the full dial before the next lap. */
const REST_SECONDS = 1.4;
const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A minute on a dial: the ring fills while the seconds count up and the
 * four stages of a visit pass by underneath. Runs while it is on screen;
 * under reduced motion it rests on the full minute.
 */
export function Speed() {
  const copy = useContent().features.speed;
  const ref = useRef<HTMLDivElement>(null);
  const seconds = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const lap = useMotionValue(0);
  const dashOffset = useTransform(lap, (value) => CIRCUMFERENCE * (1 - value));
  const [stage, setStage] = useState(0);

  useMotionValueEvent(lap, "change", (value) => {
    if (seconds.current) seconds.current.textContent = String(Math.round(value * SECONDS_SHOWN));
    setStage(Math.min(Math.floor(value * copy.stages.length), copy.stages.length - 1));
  });

  useEffect(() => {
    if (reduceMotion) {
      lap.set(1);
      return;
    }
    if (!inView || !pageVisible) return;
    const controls = animate(lap, [0, 1], {
      duration: LAP_SECONDS,
      ease: "linear",
      repeat: Infinity,
      repeatDelay: REST_SECONDS,
    });
    return () => controls.stop();
  }, [inView, pageVisible, reduceMotion, lap]);

  return (
    <div ref={ref} aria-hidden="true" className="flex flex-col items-center gap-4">
      <div className="relative grid size-36 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
          <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="6" className="stroke-blue/12" />
          <motion.circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className="stroke-blue"
            strokeDasharray={CIRCUMFERENCE}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>
        <p className="flex flex-col items-center leading-none">
          <span ref={seconds} className="text-[2.75rem] font-bold tracking-[-0.04em] text-navy tabular-nums">
            0
          </span>
          <span className="mt-1 text-[0.75rem] font-semibold text-faint">{copy.unit}</span>
        </p>
      </div>
      <ol className="flex flex-wrap justify-center gap-1.5">
        {copy.stages.map((name, index) => (
          <li
            key={name}
            data-on={index <= stage}
            className="rounded-full bg-fg/7 px-2.5 py-1 text-[0.75rem] font-semibold text-faint transition-colors duration-300 data-[on=true]:bg-blue data-[on=true]:text-white"
          >
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
