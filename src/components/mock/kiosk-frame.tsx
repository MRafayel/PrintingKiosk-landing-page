import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Outer size of the kiosk's display, in the stage's design pixels. */
export const KIOSK_SIZE = { width: 240, height: 410 } as const;

interface KioskFrameProps {
  /** Name read to assistive tech in place of the animated screen. */
  label: string;
  children: ReactNode;
  className?: string;
  /** Where the frame sits, when it is positioned by its parent. */
  position?: Pick<CSSProperties, "left" | "top">;
}

/**
 * The kiosk's display as it looks in real life: a black slab with a lit
 * white edge. Its content is drawn in design pixels.
 */
export function KioskFrame({ label, children, className, position }: KioskFrameProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "rounded-[20px] bg-[#07090c] p-[10px]",
        "shadow-[0_0_0_2px_rgb(255_255_255/0.92),0_0_26px_3px_rgb(190_225_255/0.45),0_40px_70px_-30px_rgb(0_0_0/0.8)]",
        className,
      )}
      style={{ ...KIOSK_SIZE, ...position }}
    >
      <div aria-hidden="true" className="relative h-full w-full overflow-hidden rounded-[11px] bg-[#edf2f7] text-ink">
        {children}
      </div>
    </div>
  );
}
