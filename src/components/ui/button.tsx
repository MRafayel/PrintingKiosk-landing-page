import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Colour per variant. `primary` and `ghost` follow the theme they sit in. */
const VARIANT_CLASSES = {
  /** Solid blue: the main action on a light surface. */
  primary: "bg-blue text-white shadow-[0_10px_24px_-10px_rgb(6_105_183/0.7)] hover:bg-blue-deep",
  /** Solid white: the main action on blue or navy. */
  inverse: "bg-white text-navy shadow-[0_12px_30px_-12px_rgb(2_20_36/0.6)] hover:bg-sky",
  /** Outlined, in the surrounding text colour. */
  ghost: "border border-hairline-strong text-fg hover:border-fg/50 hover:bg-fg/6",
} as const;

const SIZE_CLASSES = {
  sm: "h-10 gap-1.5 px-4.5 text-sm",
  lg: "h-13 gap-2 px-7 text-[0.9375rem]",
} as const;

/** Visual options of a button-styled link. */
export interface ButtonStyleProps {
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
}

/** Class string for a button-styled element. */
export function buttonClasses({ variant = "primary", size = "lg" }: ButtonStyleProps = {}): string {
  return cn(
    "group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-semibold",
    "tracking-[-0.01em] whitespace-nowrap transition-[background-color,border-color,color,scale] duration-200",
    "ease-out-expo focus-visible:outline-offset-4 active:scale-[0.97]",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
  );
}

/** A link styled as a button. External links open in a new tab. */
export function ButtonLink({ variant, size, className, href, ...props }: ComponentProps<"a"> & ButtonStyleProps) {
  const external = href?.startsWith("http");
  return (
    <a
      href={href}
      className={cn(buttonClasses({ variant, size }), className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : null)}
      {...props}
    />
  );
}
