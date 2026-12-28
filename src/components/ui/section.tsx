import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Colour theme a section declares for itself and everything inside it. */
export type SectionTheme = "light" | "dark";

/** What the band above a section ends in: the colour its top edge blends from. */
const SEAM_COLORS = {
  white: "var(--color-white)",
  navy: "var(--color-navy-deep)",
} as const;

export type SeamColor = keyof typeof SEAM_COLORS;

/**
 * Softens the line where two sections meet: a short wash of the colour of
 * the band above, laid over the top of this one and fading out downwards.
 * It sits behind the section's content. The section must be `relative
 * isolate` (a <Section> is).
 */
export function SectionSeam({ from }: { from: SeamColor }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-14 [mask-image:linear-gradient(to_bottom,black,rgb(0_0_0/0.5)_36%,rgb(0_0_0/0.14)_70%,transparent)] sm:h-20"
      style={{ background: SEAM_COLORS[from] }}
    />
  );
}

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
export function Section({ theme = "light", seam, className, children, ...props }: SectionProps) {
  return (
    <section data-theme={theme} className={cn("relative isolate bg-canvas py-section text-fg", className)} {...props}>
      {seam ? <SectionSeam from={seam} /> : null}
      {children}
    </section>
  );
}
