import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Colour theme a section declares for itself and everything inside it. */
export type SectionTheme = "light" | "dark";

/** What the band above a section ends in: the colour its top edge blends from. */
const SEAM_COLORS = {
  white: "var(--color-white)",
  navy: "var(--color-navy-deep)",
} as const;

export type SeamColor = keyof typeof SEAM_COLORS;

/** How far down a section its top edge keeps some of the colour above it. */
const SEAM_HEIGHT = "clamp(3.5rem, 9vw, 5rem)";

/**
 * Softens the line where two sections meet: the section starts in the
 * colour of the band above and fades into its own over a short distance.
 *
 * The whole background is one gradient, with no separate colour beneath
 * it, and the section is pulled up over the last pixel of the band above
 * (`SEAM_CLASS`). On screens whose pixels do not line up with CSS pixels,
 * two layers, or two boxes that merely touch, are rounded differently and
 * leave a hairline between the sections; one layer over an overlap cannot.
 * Spread the result into the section's `style`.
 */
export function seamStyle(from: SeamColor): CSSProperties {
  const above = SEAM_COLORS[from];
  const own = "var(--theme-canvas)";
  const mixed = (share: number) => `color-mix(in srgb, ${above} ${share}%, ${own})`;
  const at = (share: number) => `calc(${SEAM_HEIGHT} * ${share})`;
  return {
    backgroundColor: "transparent",
    backgroundImage: `linear-gradient(to bottom, ${above}, ${mixed(50)} ${at(0.36)}, ${mixed(14)} ${at(0.7)}, ${own} ${SEAM_HEIGHT}, ${own})`,
  };
}

/** Goes with `seamStyle`: overlaps the band above by one pixel. */
export const SEAM_CLASS = "-mt-px";

type SectionProps = ComponentProps<"section"> & {
  /** Swaps the semantic colour tokens (canvas, fg, muted, hairline, card…). */
  theme?: SectionTheme;
  /** The colour of the band above, so this section's top edge can blend from it. */
  seam?: SeamColor;
};

/**
 * A full-width page band with its own theme and the standard vertical
 * padding. Put a <Container> inside for the page grid. The header reads
 * `data-theme` to decide which ink to use over the band.
 */
export function Section({ theme = "light", seam, className, style, ...props }: SectionProps) {
  return (
    <section
      data-theme={theme}
      className={cn("relative isolate bg-canvas py-section text-fg", seam && SEAM_CLASS, className)}
      style={seam ? { ...seamStyle(seam), ...style } : style}
      {...props}
    />
  );
}
