import type { CSSProperties } from "react";
import { PAPER_FLOOR } from "@/lib/paper-marks";

/**
 * How many times the facts are laid end to end. The band slides by one
 * copy and starts again, so the others must fill the widest screen while
 * it does: four copies of a short list do.
 */
const COPIES = 4;

/** One pass of the facts. */
function Facts({ facts, hidden }: { facts: string[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {facts.map((fact) => (
        <li key={fact} className="flex items-center gap-8 pr-8 text-sm font-medium whitespace-nowrap text-white/80">
          {fact}
          <span aria-hidden="true" className="size-1 rounded-full bg-white/40" />
        </li>
      ))}
    </ul>
  );
}

/** A slow band of short facts along the bottom of the hero. Pauses on hover. */
export function FactTicker({ facts }: { facts: string[] }) {
  return (
    <div
      {...PAPER_FLOOR}
      className="group relative z-30 overflow-hidden border-t border-white/12 py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
    >
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused]"
        style={{ "--marquee-copies": COPIES } as CSSProperties}
      >
        {Array.from({ length: COPIES }, (_, copy) => (
          <Facts key={copy} facts={facts} hidden={copy > 0} />
        ))}
      </div>
    </div>
  );
}
