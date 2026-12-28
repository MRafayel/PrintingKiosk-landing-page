import { Map as MapLibreMap, Marker, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Locale } from "@/content/locales";
import { mapStyle } from "./map-style";

/** Where the camera starts (the city from above) and where it lands (the street, leaning in). */
const OVERVIEW = { zoom: 12.4, pitch: 0, bearing: 0 } as const;
const CLOSE_UP = { zoom: 16.3, pitch: 52, bearing: -18 } as const;
const ZOOM_RANGE = { min: 10.5, max: 18.5 } as const;
/** How long the flight from the overview to the close-up takes. */
const ARRIVE_MS = 4200;
const RETURN_MS = 1600;
const ZOOM_STEP_MS = 320;

// The library runs its tile decoding in a worker that ships as a file of its own.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());

export interface KioskMapOptions {
  /** Where the kiosk stands. */
  latitude: number;
  longitude: number;
  /** Language of the street names. */
  locale: Locale;
  /** The element drawn at the kiosk's position; its bottom centre is the point. */
  marker: HTMLElement;
  /** Shown when a plain scroll or a one-finger drag reaches the map. */
  scrollHints: { windows: string; mac: string; touch: string };
  /** Called once the map has drawn its first frame. */
  onReady: () => void;
  /** Called when the map cannot be shown at all. */
  onError: () => void;
}

export interface KioskMap {
  /** Brings the camera to the kiosk: a flight, or a cut under reduced motion. */
  goToKiosk(options: { animate: boolean; arriving?: boolean }): void;
  zoomBy(steps: number): void;
  dispose(): void;
}

/**
 * The map of where the kiosk stands, drawn in `container`. It opens on the
 * whole city; `goToKiosk` flies it down to the street. The page keeps its
 * scroll: zooming needs Ctrl or ⌘, and on touch screens moving the map
 * takes two fingers.
 *
 * Returns null when the browser cannot draw it.
 */
export function createKioskMap(container: HTMLElement, options: KioskMapOptions): KioskMap | null {
  const center: [number, number] = [options.longitude, options.latitude];
  let map: MapLibreMap;
  try {
    map = new MapLibreMap({
      container,
      style: mapStyle(options.locale),
      center,
      ...OVERVIEW,
      minZoom: ZOOM_RANGE.min,
      maxZoom: ZOOM_RANGE.max,
      maxPitch: 65,
      cooperativeGestures: true,
      attributionControl: { compact: true },
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": options.scrollHints.windows,
        "CooperativeGesturesHandler.MacHelpText": options.scrollHints.mac,
        "CooperativeGesturesHandler.MobileHelpText": options.scrollHints.touch,
      },
    });
  } catch {
    return null;
  }

  let ready = false;
  map.once("load", () => {
    ready = true;
    new Marker({ element: options.marker, anchor: "bottom" }).setLngLat(center).addTo(map);
    options.onReady();
  });
  // Before the first frame an error means there is no map to show; after it, a tile that failed is not worth a word.
  map.on("error", () => {
    if (!ready) options.onError();
  });

  return {
    goToKiosk({ animate, arriving = false }) {
      const camera = { center, ...CLOSE_UP };
      if (animate) map.flyTo({ ...camera, duration: arriving ? ARRIVE_MS : RETURN_MS, essential: true });
      else map.jumpTo(camera);
    },
    zoomBy(steps) {
      map.easeTo({ zoom: map.getZoom() + steps, duration: ZOOM_STEP_MS });
    },
    dispose() {
      map.remove();
    },
  };
}
