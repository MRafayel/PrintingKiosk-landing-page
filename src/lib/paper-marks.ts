/**
 * Marks for the hero's drifting pages (see `hero/paper-field`). Spread one
 * onto an element to tell the pages how to behave around it.
 */

/** Pages bounce off this element instead of crossing it: the buttons. */
export const PAPER_OBSTACLE = { "data-paper-obstacle": "" } as const;
/** Pages stay below this element, wherever it is over the hero: the header. */
export const PAPER_CEILING = { "data-paper-ceiling": "" } as const;
/** Pages stay above this element: the band along the bottom of the hero. */
export const PAPER_FLOOR = { "data-paper-floor": "" } as const;
/** Pages turn faint while they pass behind this element, so its text always reads. */
export const PAPER_GUARD = { "data-paper-guard": "" } as const;

export const PAPER_OBSTACLE_SELECTOR = "[data-paper-obstacle]";
export const PAPER_CEILING_SELECTOR = "[data-paper-ceiling]";
export const PAPER_FLOOR_SELECTOR = "[data-paper-floor]";
export const PAPER_GUARD_SELECTOR = "[data-paper-guard]";
