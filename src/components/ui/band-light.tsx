import { cn } from "@/lib/cn";

/**
 * A lighter blue light behind the blocks of a dark section: a soft oval a
 * little wider than the blocks, seen in the margins around them. Place it
 * down the section with `top-*` (its middle) and `h-*`.
 *
 * Phones have no such margins: the blocks reach the screen's edges and the
 * oval would be hidden behind them. There it is left out and each block
 * carries a little of the same light around itself instead (`BLOCK_HALO`).
 */
export function BandLight({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-1/2 -z-10 w-[min(84rem,112%)] -translate-1/2 rounded-full bg-blue/32 blur-[130px] max-sm:hidden",
        className,
      )}
    />
  );
}

/** On phones, the light around one block of a dark section. Goes on the block, or on a box of exactly its size. */
export const BLOCK_HALO = "max-sm:shadow-halo";
