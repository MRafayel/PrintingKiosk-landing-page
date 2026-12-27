/** A point in pixels. */
export interface Point {
  x: number;
  y: number;
}

/** The corners of a quadrilateral, clockwise from the top left. */
export type Quad = readonly [Point, Point, Point, Point];

/**
 * The CSS `matrix3d()` that maps a `width` x `height` box (transform-origin
 * at its top left corner) onto `quad`, so flat content can be drawn on a
 * surface photographed in perspective.
 *
 * Solves the projective transform of the unit square onto the quad (the
 * classic square-to-quad mapping) and scales it by the box size.
 */
export function quadMatrix3d(width: number, height: number, quad: Quad): string {
  const [p0, p1, p2, p3] = quad;
  const dx1 = p1.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dx2 = p3.x - p2.x;
  const dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const denominator = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / denominator;
  const h = (dx1 * sy - sx * dy1) / denominator;

  // Unit square -> quad, then divided through by the box size.
  const a = (p1.x - p0.x + g * p1.x) / width;
  const b = (p1.y - p0.y + g * p1.y) / width;
  const c = g / width;
  const d = (p3.x - p0.x + h * p3.x) / height;
  const e = (p3.y - p0.y + h * p3.y) / height;
  const f = h / height;

  // Column-major, with the unused z axis left as identity.
  return `matrix3d(${[a, b, 0, c, d, e, 0, f, 0, 0, 1, 0, p0.x, p0.y, 0, 1].join(",")})`;
}

/**
 * `quad` shrunk towards its middle: `insetX` and `insetY` are the share of
 * its width and height cut from each side (0.05 trims 5% left and right).
 * Good for small insets, where a straight blend of the corners is close
 * enough to the true perspective.
 */
export function insetQuad(quad: Quad, insetX: number, insetY: number): Quad {
  const [topLeft, topRight, bottomRight, bottomLeft] = quad;
  const at = (u: number, v: number): Point => {
    const top = { x: topLeft.x + (topRight.x - topLeft.x) * u, y: topLeft.y + (topRight.y - topLeft.y) * u };
    const bottom = {
      x: bottomLeft.x + (bottomRight.x - bottomLeft.x) * u,
      y: bottomLeft.y + (bottomRight.y - bottomLeft.y) * u,
    };
    return { x: top.x + (bottom.x - top.x) * v, y: top.y + (bottom.y - top.y) * v };
  };
  return [at(insetX, insetY), at(1 - insetX, insetY), at(1 - insetX, 1 - insetY), at(insetX, 1 - insetY)];
}
