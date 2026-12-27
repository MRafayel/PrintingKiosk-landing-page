import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** The small uppercase label above a heading, with the brand dot before it. */
export function Eyebrow({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("inline-flex items-center gap-2.5 text-eyebrow text-accent-ink uppercase", className)} {...props}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </p>
  );
}
