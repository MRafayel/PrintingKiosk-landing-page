/**
 * How the hero's loose pages move among the things on the page. Plain
 * numbers on the content plane (world units, y up); nothing here knows
 * about WebGL or the DOM, so it can be run and checked on its own.
 *
 * A page is a circle. It lives in an arena: the hero, with a ceiling under
 * the header and a floor above the ticker. Inside the arena are obstacles
 * (the buttons), which a page bounces off and never overlaps.
 */

/** A rectangle by its edges. */
export interface Rect {
  left: number;
  right: number;
  bottom: number;
  top: number;
}

/**
 * Where pages may be. At the left and right a page's centre stays inside,
 * so half of it may leave the hero. The top and bottom work the same way,
 * unless something solid is there (the header, the ticker): then the whole
 * page stays clear of it.
 */
export interface Arena extends Rect {
  solidTop: boolean;
  solidBottom: boolean;
}

/** A page as the physics sees it. */
export interface Body {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  /** The steady motion the page settles into; a bounce turns it around. */
  driftX: number;
  driftY: number;
  radius: number;
}

/** Share of its speed a page keeps when it bounces. */
const RESTITUTION = 0.55;
/** A page must hit a surface at least this fast for it to count as an impact: resting against one does not. */
const IMPACT_SPEED = 0.06;
/** How many random spots are tried when looking for a free one. */
const PLACEMENT_TRIES = 40;

/**
 * Turns a page away from a surface whose outward normal is (`normalX`,
 * `normalY`). Returns true when the page actually struck it, as opposed to
 * leaning on it.
 */
function bounce(body: Body, normalX: number, normalY: number): boolean {
  const speed = body.velocityX * normalX + body.velocityY * normalY;
  if (speed < 0) {
    body.velocityX -= (1 + RESTITUTION) * speed * normalX;
    body.velocityY -= (1 + RESTITUTION) * speed * normalY;
  }
  const drift = body.driftX * normalX + body.driftY * normalY;
  if (drift < 0) {
    body.driftX -= 2 * drift * normalX;
    body.driftY -= 2 * drift * normalY;
  }
  return speed < -IMPACT_SPEED;
}

/** The highest and lowest a page's centre may be in the arena. */
function verticalLimits(body: Body, arena: Arena): { top: number; bottom: number } {
  return {
    top: arena.top - (arena.solidTop ? body.radius : 0),
    bottom: arena.bottom + (arena.solidBottom ? body.radius : 0),
  };
}

/** Keeps a page inside the arena. Returns true when it struck an edge. */
export function confine(body: Body, arena: Arena): boolean {
  let struck = false;
  if (body.x < arena.left) {
    body.x = arena.left;
    struck = bounce(body, 1, 0) || struck;
  } else if (body.x > arena.right) {
    body.x = arena.right;
    struck = bounce(body, -1, 0) || struck;
  }

  const { top, bottom } = verticalLimits(body, arena);
  if (top < bottom) {
    // The ceiling and the floor have closed on each other: there is no room, so the page waits in between.
    body.y = (top + bottom) / 2;
  } else if (body.y > top) {
    body.y = top;
    struck = bounce(body, 0, -1) || struck;
  } else if (body.y < bottom) {
    body.y = bottom;
    struck = bounce(body, 0, 1) || struck;
  }
  return struck;
}

/** The distance between two rectangles: zero when they touch or overlap. */
function gapBetween(a: Rect, b: Rect): number {
  const sideways = Math.max(0, a.left - b.right, b.left - a.right);
  const upright = Math.max(0, a.bottom - b.top, b.bottom - a.top);
  return Math.hypot(sideways, upright);
}

/** Joins every pair of rectangles a page of this size cannot pass between into one. */
function joinAcrossNarrowGaps(boxes: Rect[], body: Body): Rect[] {
  const joined = [...boxes];
  for (let first = 0; first < joined.length; first += 1) {
    for (let second = first + 1; second < joined.length; second += 1) {
      const a = joined[first];
      const b = joined[second];
      if (gapBetween(a, b) >= body.radius * 2) continue;
      joined[first] = {
        left: Math.min(a.left, b.left),
        right: Math.max(a.right, b.right),
        bottom: Math.min(a.bottom, b.bottom),
        top: Math.max(a.top, b.top),
      };
      joined.splice(second, 1);
      // The larger box may now reach others: look at this one again from the start.
      second = first;
    }
  }
  return joined;
}

/** Stretches a rectangle to every edge of the arena that a page of this size cannot pass it by. */
function reachNearEdges(box: Rect, body: Body, arena: Arena): Rect {
  const room = (solid: boolean) => body.radius * (solid ? 2 : 1);
  return {
    left: box.left - arena.left < room(false) ? -Infinity : box.left,
    right: arena.right - box.right < room(false) ? Infinity : box.right,
    bottom: box.bottom - arena.bottom < room(arena.solidBottom) ? -Infinity : box.bottom,
    top: arena.top - box.top < room(arena.solidTop) ? Infinity : box.top,
  };
}

/**
 * The obstacles as a page of this size meets them. Any gap the page cannot
 * fit through is closed: two obstacles that close together become one, and
 * an obstacle that close to an edge of the arena reaches it. Without this a
 * page could drift, or be pushed, into a slot between two buttons or beside
 * the header and be knocked back and forth there for ever.
 */
export function blockersFor(body: Body, obstacles: Rect[], arena: Arena): Rect[] {
  let blockers = obstacles;
  // Reaching an edge can bring two blockers together, so join again until nothing changes.
  for (let pass = 0; pass <= obstacles.length; pass += 1) {
    const joined = joinAcrossNarrowGaps(blockers, body).map((box) => reachNearEdges(box, body, arena));
    if (joined.length === blockers.length && pass > 0) return joined;
    blockers = joined;
  }
  return blockers;
}

/** How far a page's circle reaches into `box`: zero or less when they do not touch. */
function overlap(x: number, y: number, radius: number, box: Rect): number {
  const nearestX = Math.min(Math.max(x, box.left), box.right);
  const nearestY = Math.min(Math.max(y, box.bottom), box.top);
  return radius - Math.hypot(x - nearestX, y - nearestY);
}

/**
 * Moves a page out of `box` (one of its blockers) if it overlaps it, and
 * bounces it off. Returns true when it struck it.
 */
export function avoid(body: Body, box: Rect): boolean {
  const nearestX = Math.min(Math.max(body.x, box.left), box.right);
  const nearestY = Math.min(Math.max(body.y, box.bottom), box.top);
  let normalX = body.x - nearestX;
  let normalY = body.y - nearestY;
  let distance = Math.hypot(normalX, normalY);
  if (distance >= body.radius) return false;

  if (distance > 0.0001) {
    normalX /= distance;
    normalY /= distance;
  } else {
    // The centre is inside the box: leave through the nearest open side.
    const exits = [
      { depth: body.x - box.left, x: -1, y: 0 },
      { depth: box.right - body.x, x: 1, y: 0 },
      { depth: body.y - box.bottom, x: 0, y: -1 },
      { depth: box.top - body.y, x: 0, y: 1 },
    ];
    const exit = exits.reduce((nearest, candidate) => (candidate.depth < nearest.depth ? candidate : nearest));
    // Closed in on every side: there is nowhere to go.
    if (!Number.isFinite(exit.depth)) return false;
    normalX = exit.x;
    normalY = exit.y;
    distance = -exit.depth;
  }
  body.x += normalX * (body.radius - distance);
  body.y += normalY * (body.radius - distance);
  return bounce(body, normalX, normalY);
}

/**
 * Puts a page somewhere in the arena where it touches nothing, so it never
 * starts inside a button or wedged against the header. If no such spot
 * turns up, it is left on the last one tried and the next steps move it out.
 */
export function placeFreely(body: Body, arena: Arena, obstacles: Rect[], random: () => number = Math.random): void {
  const { top, bottom } = verticalLimits(body, arena);
  const blockers = blockersFor(body, obstacles, arena);
  for (let attempt = 0; attempt < PLACEMENT_TRIES; attempt += 1) {
    body.x = arena.left + random() * (arena.right - arena.left);
    body.y = top < bottom ? (top + bottom) / 2 : bottom + random() * (top - bottom);
    if (blockers.every((box) => overlap(body.x, body.y, body.radius, box) <= 0)) return;
  }
}
