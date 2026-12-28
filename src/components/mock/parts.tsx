"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CheckIcon, FileIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { ARRIVE, SNAPPY_SPRING } from "@/lib/motion";

/** The heading of a kiosk or phone screen. */
export function ScreenTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[17px] leading-[1.15] font-extrabold tracking-[-0.03em] text-navy", className)}>
      {children}
    </p>
  );
}

/** A small rounded status label. `tone` is blue while something is under way, solid once it is done. */
export function StatusPill({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "solid" | "quiet" }) {
  return (
    <motion.span
      layout
      transition={SNAPPY_SPRING}
      className={cn(
        "inline-flex shrink-0 items-center gap-[3px] rounded-full px-[6px] py-[2px] text-[9px] font-bold whitespace-nowrap",
        tone === "soft" && "bg-sky text-blue",
        tone === "solid" && "bg-blue text-white",
        tone === "quiet" && "bg-ink/8 text-ink/60",
      )}
    >
      {children}
    </motion.span>
  );
}

interface FileRowProps {
  name: string;
  /** Second line under the name, e.g. the page count. */
  detail?: string;
  /** What sits at the end of the row: a status pill, a tick… */
  trailing?: ReactNode;
  /** Upload progress from 0 to 1; shows a bar under the row while below 1. */
  progress?: number;
  className?: string;
}

/** One document in a list: icon, name, an optional detail and a trailing status. Rises in when it appears. */
export function FileRow({ name, detail, trailing, progress, className }: FileRowProps) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={ARRIVE}
      className={cn(
        "relative flex items-center gap-[8px] overflow-hidden rounded-[12px] bg-white px-[9px] py-[8px] shadow-card",
        className,
      )}
    >
      <span className="text-[19px] text-blue">
        <FileIcon />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[11.5px] leading-tight font-bold">{name}</span>
        {detail ? <span className="text-[9.5px] leading-tight text-ink/55">{detail}</span> : null}
      </span>
      {trailing}
      {progress !== undefined && progress < 1 ? (
        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-blue/12">
          <motion.span
            className="block h-full origin-left bg-blue"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </span>
      ) : null}
    </motion.li>
  );
}

/** A filled circle with a tick that pops in: "done". */
export function DoneMark({ size, className }: { size: number; className?: string }) {
  return (
    <motion.span
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 17 }}
      className={cn("grid place-items-center rounded-full bg-blue text-white", className)}
      style={{ width: size, height: size, fontSize: size * 0.55 }}
    >
      <CheckIcon />
    </motion.span>
  );
}

/** The wide button at the bottom of a screen. Blue once `ready`, grey before; dips while `pressed`. */
export function ScreenButton({
  children,
  ready = true,
  pressed = false,
}: {
  children: ReactNode;
  ready?: boolean;
  pressed?: boolean;
}) {
  return (
    <motion.span
      animate={{ scale: pressed ? 0.95 : 1 }}
      transition={SNAPPY_SPRING}
      className={cn(
        "flex h-[34px] w-full items-center justify-center rounded-[12px] text-[12px] font-extrabold transition-colors duration-300",
        ready ? "bg-blue text-white shadow-[0_8px_18px_-8px_rgb(6_105_183/0.8)]" : "bg-ink/10 text-ink/40",
      )}
    >
      {children}
    </motion.span>
  );
}

/**
 * A fingertip on a touchscreen: a soft dot that glides to `x`, `y` (design
 * pixels inside its screen) and ripples each time `tap` changes. Hidden
 * while `visible` is false.
 */
export function TouchDot({ x, y, tap, visible = true }: { x: number; y: number; tap: number; visible?: boolean }) {
  return (
    <motion.span
      className="pointer-events-none absolute top-0 left-0 z-10 -mt-[13px] -ml-[13px] size-[26px]"
      initial={false}
      animate={{ x, y, opacity: visible ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 20 }}
    >
      <span className="absolute inset-0 rounded-full border border-white/80 bg-blue/35 shadow-[0_2px_10px_rgb(6_105_183/0.5)]" />
      <motion.span
        key={tap}
        className="absolute inset-0 rounded-full border-2 border-blue"
        initial={{ scale: 0.6, opacity: tap === 0 ? 0 : 0.9 }}
        animate={{ scale: 2.1, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
      />
    </motion.span>
  );
}
