"use client";

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { BLOCK_HALO } from "@/components/ui/band-light";
import { ExternalIcon, PinIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useElementWidth } from "@/lib/use-fit-scale";
import { useMediaQuery } from "@/lib/use-media-query";
import { CopyAddress } from "./copy-address";
import { mapLinkProps, useTouchDevice } from "./map-link";

/** From this width up the card floats over the map and rests closed; below it the card sits under the map, open. */
const FLOATING_FROM = "(min-width: 48rem)";
/** Width of the open card, in rem. */
const OPEN_WIDTH_REM = 23;
/** What stands beside the address when the card is closed: the padding (`p-5`), the icon (`size-9`) and the gap (`gap-3`), in rem. */
const AROUND_ADDRESS_REM = 2 * 1.25 + 2.25 + 0.75;

/** A part of the card that is only there while it is open: it unfolds in height and fades in. */
function Unfolding({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

/**
 * The place's card on the map. At rest it is one line, the address; under
 * the pointer, with keyboard focus inside it, or after a tap, it opens to
 * show the building's name and a link to the place in each maps app. On
 * narrow screens it sits under the map and is always open.
 *
 * The open card's content is laid out at its full width from the start, so
 * nothing reflows while the card grows: it is only uncovered.
 */
export function LocationCard() {
  const copy = useContent().location;
  const card = useRef<HTMLDivElement>(null);
  const address = useRef<HTMLDivElement>(null);
  const addressWidth = useElementWidth(address);
  const floating = useMediaQuery(FLOATING_FROM);
  const touchDevice = useTouchDevice();
  const [engaged, setEngaged] = useState(false);
  const open = engaged || !floating;

  // A tap opens the card; a tap anywhere else closes it again.
  useEffect(() => {
    if (!engaged) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!card.current?.contains(event.target as Node)) setEngaged(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [engaged]);

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && !card.current?.contains(document.activeElement)) setEngaged(false);
  };
  const onBlur = (event: FocusEvent) => {
    if (!card.current?.contains(event.relatedTarget)) setEngaged(false);
  };

  // Closed, the card is exactly as wide as its one line.
  const closedWidth = addressWidth === null ? undefined : `calc(${addressWidth}px + ${AROUND_ADDRESS_REM}rem)`;

  return (
    <div
      ref={card}
      data-theme="light"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={onPointerLeave}
      onFocus={() => setEngaged(true)}
      onBlur={onBlur}
      style={floating ? { width: open ? `${OPEN_WIDTH_REM}rem` : closedWidth } : undefined}
      className={cn(
        "overflow-hidden rounded-2xl border border-hairline bg-card text-fg shadow-lift",
        // Under the map on phones, with the same light around it as the map has.
        BLOCK_HALO,
        "transition-[width] duration-500 ease-out-expo max-md:mt-4 md:absolute md:bottom-6 md:left-6",
      )}
    >
      <div className="p-5" style={floating ? { width: `${OPEN_WIDTH_REM}rem` } : undefined}>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-lg text-accent-ink">
            <PinIcon />
          </span>
          <div className="min-w-0">
            <Unfolding open={open}>
              <p className="pb-0.5 text-lg leading-snug font-semibold tracking-[-0.02em]">{copy.place}</p>
            </Unfolding>
            <div ref={address} className="w-fit">
              <CopyAddress />
            </div>
          </div>
        </div>
        <Unfolding open={open}>
          <div className="mt-5 border-t border-hairline pt-4">
            <p className="text-[0.8125rem] font-semibold text-faint">{copy.directions}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {site.location.maps.map((map) => (
                <li key={map.name}>
                  <a
                    {...mapLinkProps(map, touchDevice)}
                    className="group inline-flex h-10 items-center gap-1 rounded-full border border-hairline-strong pr-3 pl-4 text-sm font-semibold transition-colors duration-200 hover:border-blue hover:bg-blue hover:text-white"
                  >
                    {map.name}
                    <ExternalIcon className="text-base text-accent-ink transition-colors duration-200 group-hover:text-white" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Unfolding>
      </div>
    </div>
  );
}
