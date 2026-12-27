import type { ComponentType } from "react";

/** What a stage's screens receive: how far its script has played. */
export interface StageScreenProps {
  phase: number;
}

/**
 * One step of "how it works" as a small scripted scene on the phone and
 * the kiosk. `times` are the moments (ms from the start) at which the
 * script moves to its next phase; both screens read the same phase, so
 * they stay in step.
 */
export interface Stage {
  times: readonly number[];
  /** The device the step is about; the only one shown on narrow screens. */
  focus: "phone" | "kiosk";
  Phone: ComponentType<StageScreenProps>;
  Kiosk: ComponentType<StageScreenProps>;
  /** What happens at the card terminal and the paper tray under the display, if anything. */
  Cabinet?: ComponentType<StageScreenProps>;
}
