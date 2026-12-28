"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MinusIcon, PlusIcon, PrinterIcon, TargetIcon } from "@/components/ui/icons";
import { useContent, useLocale } from "@/content/content-provider";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { KioskMap as KioskMapHandle } from "./map";
import { mapLinkProps, useTouchDevice } from "./map-link";

/** How close to the viewport the map must be before it starts loading. */
const LOAD_MARGIN = "600px 0px";
/** Share of the map that must be on screen before the camera flies in. */
const ARRIVE_IN_VIEW_AMOUNT = 0.45;

type Status = "waiting" | "ready" | "failed";

/**
 * The kiosk's pin: the brand's blue dot with a printer on it, and a slow
 * ring so the eye finds it. Pressing it opens the place in a maps app.
 */
function Pin({ label }: { label: string }) {
  const touchDevice = useTouchDevice();
  return (
    <a
      {...mapLinkProps(site.location.pin, touchDevice)}
      aria-label={label}
      title={label}
      className="group relative flex cursor-pointer flex-col items-center rounded-full"
    >
      <span className="relative grid size-12 place-items-center rounded-full bg-blue text-2xl text-white shadow-lift ring-4 ring-white transition-[scale,background-color] duration-200 ease-out-expo group-hover:scale-110 group-hover:bg-blue-deep group-active:scale-95">
        <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full bg-blue" />
        <PrinterIcon className="relative" />
      </span>
      <span aria-hidden="true" className="-mt-2 size-3.5 rotate-45 rounded-[3px] bg-white" />
    </a>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-10 cursor-pointer place-items-center rounded-full bg-white text-lg text-navy shadow-card transition-[background-color,scale] duration-200 hover:bg-sky active:scale-[0.94]"
    >
      {children}
    </button>
  );
}

/**
 * The interactive map of where the kiosk stands. The map library and its
 * street data load only when the section is near the viewport. The map
 * opens on the whole city and, once it is properly on screen, flies down
 * to the kiosk's street; under reduced motion it simply starts there.
 * Until it has loaded, and where it cannot load, the pin rests on a plain
 * backdrop and the links beside the map still lead to the place.
 */
export function KioskMap({ className }: { className?: string }) {
  const copy = useContent().location;
  const locale = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<KioskMapHandle | null>(null);
  const [marker, setMarker] = useState<HTMLElement | null>(null);
  const [status, setStatus] = useState<Status>("waiting");
  const near = useInView(frame, { once: true, margin: LOAD_MARGIN });
  const inView = useInView(frame, { once: true, amount: ARRIVE_IN_VIEW_AMOUNT });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = container.current;
    if (!near || !element) return;
    let cancelled = false;
    const pin = document.createElement("div");

    void import("./map").then(({ createKioskMap }) => {
      if (cancelled) return;
      const created = createKioskMap(element, {
        latitude: site.location.latitude,
        longitude: site.location.longitude,
        locale,
        marker: pin,
        scrollHints: { windows: copy.scrollHintWindows, mac: copy.scrollHintMac, touch: copy.scrollHintTouch },
        onReady: () => setStatus("ready"),
        onError: () => setStatus("failed"),
      });
      if (!created) {
        setStatus("failed");
        return;
      }
      map.current = created;
      setMarker(pin);
    });

    return () => {
      cancelled = true;
      map.current?.dispose();
      map.current = null;
      setMarker(null);
      setStatus("waiting");
    };
  }, [near, locale, copy.scrollHintWindows, copy.scrollHintMac, copy.scrollHintTouch]);

  useEffect(() => {
    if (status === "ready" && inView) map.current?.goToKiosk({ animate: !reduceMotion, arriving: true });
  }, [status, inView, reduceMotion]);

  const ready = status === "ready";

  return (
    <div
      ref={frame}
      data-theme="light"
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border border-hairline bg-[#eef5fb] shadow-card",
        className,
      )}
    >
      {/* What is there before the map, and instead of it where it cannot load. */}
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-blue/35" />
      {ready ? null : (
        <div className="absolute inset-0 grid place-items-center">
          <Pin label={copy.pinLabel} />
        </div>
      )}
      <div
        ref={container}
        role="region"
        aria-label={copy.mapLabel}
        className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
      />
      {marker ? createPortal(<Pin label={copy.pinLabel} />, marker) : null}
      {ready ? (
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <ControlButton label={copy.zoomIn} onClick={() => map.current?.zoomBy(1)}>
            <PlusIcon />
          </ControlButton>
          <ControlButton label={copy.zoomOut} onClick={() => map.current?.zoomBy(-1)}>
            <MinusIcon />
          </ControlButton>
          <ControlButton label={copy.recenter} onClick={() => map.current?.goToKiosk({ animate: !reduceMotion })}>
            <TargetIcon />
          </ControlButton>
        </div>
      ) : null}
    </div>
  );
}
