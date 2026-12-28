"use client";

import { motion, type MotionValue } from "motion/react";
import { cn } from "@/lib/cn";

interface ProgressLineProps {
  /** How much of the line is filled, from 0 to 1. */
  progress: MotionValue<number>;
  /** Where the line sits in its (positioned) parent, e.g. `inset-x-4 bottom-0`. */
  className?: string;
}

/** A thin line that fills from left to right: how long until the thing it sits on gives way to the next. */
export function ProgressLine({ progress, className }: ProgressLineProps) {
  return (
    <span aria-hidden="true" className={cn("absolute h-0.5 overflow-hidden rounded-full bg-blue/15", className)}>
      <motion.span className="absolute inset-0 origin-left bg-blue" style={{ scaleX: progress }} />
    </span>
  );
}
