import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Outer size of the phone, in the stage's design pixels. */
export const PHONE_SIZE = { width: 196, height: 400 } as const;

interface PhoneFrameProps {
  /** Name read to assistive tech in place of the animated screen. */
  label: string;
  children: ReactNode;
  className?: string;
  /** Where the frame sits, when it is positioned by its parent. */
  position?: Pick<CSSProperties, "left" | "top">;
}

/** A phone: dark body, rounded screen, speaker slot. Its content is drawn in design pixels. */
export function PhoneFrame({ label, children, className, position }: PhoneFrameProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("rounded-[36px] bg-[#0b1522] p-[7px] shadow-device ring-1 ring-white/15", className)}
      style={{ ...PHONE_SIZE, ...position }}
    >
      <div aria-hidden="true" className="relative h-full w-full overflow-hidden rounded-[29px] bg-[#f4f9fd] text-ink">
        {children}
        <span className="absolute top-[8px] left-1/2 h-[14px] w-[52px] -translate-x-1/2 rounded-full bg-[#0b1522]" />
      </div>
    </div>
  );
}
