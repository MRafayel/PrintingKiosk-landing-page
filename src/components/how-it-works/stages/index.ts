import type { StepId } from "@/content/how-it-works";
import { chooseStage } from "./choose";
import { payStage } from "./pay";
import { scanStage } from "./scan";
import { setupStage } from "./setup";
import { takeStage } from "./take";
import type { Stage } from "./types";

/** The scripted scene of each step. */
export const STAGES: Record<StepId, Stage> = {
  scan: scanStage,
  choose: chooseStage,
  setup: setupStage,
  pay: payStage,
  take: takeStage,
};

export type { Stage } from "./types";
