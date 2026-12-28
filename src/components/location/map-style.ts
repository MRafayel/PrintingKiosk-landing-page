import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import type { Locale } from "@/content/locales";

/**
 * The map's look: street data drawn in the page's own blues, with nothing
 * on it that is not needed to find a building. The data is OpenStreetMap,
 * served as vector tiles in the OpenMapTiles layout.
 */

const TILES_URL = "https://tiles.openfreemap.org/planet";
const GLYPHS_URL = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const SOURCE = "streets";

const COLOR = {
  land: "#eef5fb",
  green: "#deecf5",
  water: "#b4d8f5",
  building: "#bfd8f0",
  buildingTop: "#d3e5f6",
  road: "#ffffff",
  roadEdge: "#cfdfee",
  path: "#c3d5e6",
  rail: "#c3d5e6",
  label: "#4a5b70",
  labelStrong: "#092f4f",
  halo: "#f6fafd",
} as const;

/** Which name of a street or district to show, by page language. */
const NAME: Record<Locale, ExpressionSpecification> = {
  hy: ["coalesce", ["get", "name:hy"], ["get", "name"]],
  en: ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]],
};

/** A road's width at a few zoom levels, as `[zoom, pixels]`; in between it grows smoothly. */
type WidthStops = readonly (readonly [zoom: number, width: number])[];

function widthByZoom(stops: WidthStops, scale = 1): ExpressionSpecification {
  const scaled = stops.flatMap(([zoom, width]) => [zoom, width * scale]);
  return ["interpolate", ["exponential", 1.5], ["zoom"], ...scaled] as ExpressionSpecification;
}

const ROADS: { id: string; classes: string[]; minzoom: number; width: WidthStops }[] = [
  {
    id: "minor",
    classes: ["minor", "service", "track"],
    minzoom: 13,
    width: [
      [13, 0.6],
      [16, 5],
      [19, 22],
    ],
  },
  {
    id: "medium",
    classes: ["secondary", "tertiary"],
    minzoom: 10,
    width: [
      [10, 0.7],
      [14, 3.5],
      [16, 9],
      [19, 30],
    ],
  },
  {
    id: "major",
    classes: ["motorway", "trunk", "primary"],
    minzoom: 6,
    width: [
      [8, 0.9],
      [14, 5],
      [16, 12],
      [19, 36],
    ],
  },
];

/** Each road is drawn twice: a slightly wider line in the edge colour, then the road itself on top. */
const ROAD_EDGE_SCALE = 1.22;

function roadLayers(part: "edge" | "fill"): LayerSpecification[] {
  return ROADS.map((road) => ({
    id: `road-${road.id}-${part}`,
    type: "line",
    source: SOURCE,
    "source-layer": "transportation",
    minzoom: road.minzoom,
    filter: ["match", ["get", "class"], road.classes, true, false],
    layout: { "line-cap": "round", "line-join": "round" },
    paint:
      part === "edge"
        ? { "line-color": COLOR.roadEdge, "line-width": widthByZoom(road.width, ROAD_EDGE_SCALE) }
        : { "line-color": COLOR.road, "line-width": widthByZoom(road.width) },
  }));
}

/** The style for a page in `locale`: labels use that language where the map data has it. */
export function mapStyle(locale: Locale): StyleSpecification {
  const name = NAME[locale];

  return {
    version: 8,
    glyphs: GLYPHS_URL,
    sources: { [SOURCE]: { type: "vector", url: TILES_URL } },
    layers: [
      { id: "land", type: "background", paint: { "background-color": COLOR.land } },
      {
        id: "green",
        type: "fill",
        source: SOURCE,
        "source-layer": "landcover",
        filter: ["match", ["get", "class"], ["grass", "wood"], true, false],
        paint: { "fill-color": COLOR.green },
      },
      { id: "park", type: "fill", source: SOURCE, "source-layer": "park", paint: { "fill-color": COLOR.green } },
      { id: "water", type: "fill", source: SOURCE, "source-layer": "water", paint: { "fill-color": COLOR.water } },
      {
        id: "waterway",
        type: "line",
        source: SOURCE,
        "source-layer": "waterway",
        paint: {
          "line-color": COLOR.water,
          "line-width": widthByZoom([
            [10, 0.8],
            [16, 4],
          ]),
        },
      },
      {
        id: "path",
        type: "line",
        source: SOURCE,
        "source-layer": "transportation",
        minzoom: 15,
        filter: ["==", ["get", "class"], "path"],
        paint: {
          "line-color": COLOR.path,
          "line-width": widthByZoom([
            [15, 0.8],
            [19, 3],
          ]),
          "line-dasharray": [2, 2],
        },
      },
      {
        id: "rail",
        type: "line",
        source: SOURCE,
        "source-layer": "transportation",
        minzoom: 11,
        filter: ["==", ["get", "class"], "rail"],
        paint: {
          "line-color": COLOR.rail,
          "line-width": widthByZoom([
            [11, 0.6],
            [17, 2.4],
          ]),
        },
      },
      ...roadLayers("edge"),
      ...roadLayers("fill"),
      {
        id: "building",
        type: "fill-extrusion",
        source: SOURCE,
        "source-layer": "building",
        minzoom: 14,
        paint: {
          "fill-extrusion-color": [
            "interpolate",
            ["linear"],
            ["coalesce", ["get", "render_height"], 6],
            0,
            COLOR.buildingTop,
            60,
            COLOR.building,
          ],
          "fill-extrusion-height": [
            "interpolate",
            ["linear"],
            ["zoom"],
            14,
            0,
            15.5,
            ["coalesce", ["get", "render_height"], 6],
          ],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.92,
        },
      },
      {
        id: "road-name",
        type: "symbol",
        source: SOURCE,
        "source-layer": "transportation_name",
        minzoom: 14,
        layout: {
          "symbol-placement": "line",
          "text-field": name,
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 14, 10, 18, 14],
          "text-letter-spacing": 0.02,
        },
        paint: { "text-color": COLOR.label, "text-halo-color": COLOR.halo, "text-halo-width": 1.4 },
      },
      {
        id: "district-name",
        type: "symbol",
        source: SOURCE,
        "source-layer": "place",
        minzoom: 11,
        maxzoom: 16,
        filter: ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter"], true, false],
        layout: {
          "text-field": name,
          "text-font": ["Noto Sans Regular"],
          "text-size": 12,
          "text-transform": "uppercase",
          "text-letter-spacing": 0.08,
          "text-max-width": 8,
        },
        paint: { "text-color": COLOR.label, "text-halo-color": COLOR.halo, "text-halo-width": 1.4 },
      },
      {
        id: "city-name",
        type: "symbol",
        source: SOURCE,
        "source-layer": "place",
        maxzoom: 13,
        filter: ["match", ["get", "class"], ["city", "town"], true, false],
        layout: {
          "text-field": name,
          "text-font": ["Noto Sans Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 6, 12, 12, 18],
          "text-max-width": 8,
        },
        paint: { "text-color": COLOR.labelStrong, "text-halo-color": COLOR.halo, "text-halo-width": 1.6 },
      },
    ],
  };
}
