"use client";

import { useInView } from "motion/react";
import { useRef, type CSSProperties, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** How far inside the viewport an element must be before it reveals. */
const REVEAL_MARGIN = "0px 0px -10% 0px";

type RevealProps = ComponentProps<"div"> & {
  /** Delay in milliseconds, for staggering siblings. */
  delay?: number;
};

/**
 * Fades and lifts its children in the first time they scroll into view.
 * Without JavaScript, when printing and under reduced motion they are
 * simply there (see the `reveal` utility).
 */
export function Reveal({ delay = 0, className, style, ...props }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const revealed = useInView(ref, { once: true, margin: REVEAL_MARGIN });
  const timing: CSSProperties | undefined = delay ? { transitionDelay: `${delay}ms` } : undefined;

  return (
    <div
      ref={ref}
      data-revealed={revealed}
      className={cn("reveal", className)}
      style={timing ? { ...timing, ...style } : style}
      {...props}
    />
  );
}
