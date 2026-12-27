/** Easing curves shared by every scripted animation on the page. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_SINE = [0.37, 0, 0.63, 1] as const;

/** The standard "arrive" transition: a short rise that settles softly. */
export const ARRIVE = { duration: 0.5, ease: EASE_OUT_EXPO } as const;

/** A spring for things that move because the visitor moved them. */
export const SNAPPY_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;
