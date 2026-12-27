import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

interface PaperSheetProps {
  /** Width of the sheet as a CSS length; everything on it scales with it. */
  width: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * A small sheet of A4 with a heading and a few lines of "text": the page's
 * decorative motif wherever paper is drawn in HTML. Sized through its font
 * size, so its details stay in proportion at any width.
 */
export function PaperSheet({ width, className, style }: PaperSheetProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex aspect-[1/1.414] w-[1em] flex-col gap-[0.09em] rounded-[0.04em] bg-white p-[0.13em] shadow-lift",
        className,
      )}
      style={{ fontSize: width, ...style }}
    >
      <span className="h-[0.07em] w-[55%] rounded-full bg-navy/75" />
      <span className="h-[0.04em] rounded-full bg-navy/18" />
      <span className="h-[0.04em] w-[92%] rounded-full bg-navy/18" />
      <span className="h-[0.04em] rounded-full bg-navy/18" />
      <span className="h-[0.04em] w-[70%] rounded-full bg-navy/18" />
    </span>
  );
}
