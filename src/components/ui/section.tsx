import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Colour theme a section declares for itself and everything inside it. */
export type SectionTheme = "light" | "dark";

type SectionProps = ComponentProps<"section"> & {
  /** Swaps the semantic colour tokens (canvas, fg, muted, hairline, card…). */
  theme?: SectionTheme;
};

/**
 * A full-width page band with its own theme and the standard vertical
 * padding. Put a <Container> inside for the page grid. The header reads
 * `data-theme` to decide which ink to use over the band.
 */
export function Section({ theme = "light", className, ...props }: SectionProps) {
  return (
    <section data-theme={theme} className={cn("relative isolate bg-canvas py-section text-fg", className)} {...props} />
  );
}
