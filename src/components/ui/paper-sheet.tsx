import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

interface PaperSheetProps {
  /** Width of the sheet as a CSS length; everything on it scales with it. */
  width: string;
  className?: string;
  style?: CSSProperties;
}

/** Lines of "text" always on the page, and those printed while it is hovered: each a width in percent. */
const RESTING_LINES = [100, 92, 100, 70] as const;
const PRINTED_LINES = [100, 96, 84, 100, 58] as const;
/** How long after the previous line each printed line starts. */
const LINE_STAGGER_MS = 110;

const LINE = "h-[0.04em] shrink-0 rounded-full bg-navy/18";

/**
 * A small sheet of A4 with a heading and a few lines of "text": the page's
 * decorative motif wherever paper is drawn in HTML. Sized through its font
 * size, so its details stay in proportion at any width.
 *
 * Under the pointer the sheet lifts and the rest of the page prints: line
 * after line is drawn from left to right until the sheet is full. The
 * lines clear again when the pointer leaves.
 */
export function PaperSheet({ width, className, style }: PaperSheetProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "group/sheet flex aspect-[1/1.414] w-[1em] flex-col gap-[0.075em] rounded-[0.04em] bg-white p-[0.13em] shadow-lift",
        "transition-[scale] duration-300 ease-out-expo hover:scale-110",
        className,
      )}
      style={{ fontSize: width, ...style }}
    >
      <span className="h-[0.07em] w-[55%] shrink-0 rounded-full bg-navy/75" />
      {RESTING_LINES.map((lineWidth, index) => (
        <span key={index} className={LINE} style={{ width: `${lineWidth}%` }} />
      ))}
      {PRINTED_LINES.map((lineWidth, index) => (
        <span
          key={index}
          className={cn(
            LINE,
            "origin-left scale-x-0 transition-transform duration-200 ease-out",
            "group-hover/sheet:scale-x-100 group-hover/sheet:delay-(--print-delay) group-hover/sheet:duration-500",
          )}
          style={{ width: `${lineWidth}%`, "--print-delay": `${index * LINE_STAGGER_MS}ms` } as CSSProperties}
        />
      ))}
    </span>
  );
}
