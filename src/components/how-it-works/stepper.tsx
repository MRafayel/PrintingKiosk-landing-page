"use client";

import { animate, useInView, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useContent } from "@/content/content-provider";
import { STEP_IDS, type StepId } from "@/content/schema";
import { ProgressLine } from "@/components/ui/progress-line";
import { cn } from "@/lib/cn";
import { hapticTap } from "@/lib/haptics";
import { useElementWidth } from "@/lib/use-fit-scale";
import { usePageVisible } from "@/lib/use-page-visible";
import { STAGE_LAYOUT, StagePlayer } from "./stage-player";
import { STAGES } from "./stages";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** How long each step stays up before the next one, in seconds. */
const STEP_SECONDS = 7.5;
/** Share of the stage that must be on screen for it to play. */
const PLAY_IN_VIEW_AMOUNT = 0.45;
/** Below this panel width only the device the step is about is shown. */
const NARROW_BELOW_PX = 520;
/** The scene never grows past this factor, so it stays crisp on wide panels. */
const MAX_SCALE = 1.28;
const PANEL_ID = "how-panel";

const NEXT_KEYS = new Set(["ArrowDown", "ArrowRight"]);
const PREVIOUS_KEYS = new Set(["ArrowUp", "ArrowLeft"]);

/** Index the arrow/Home/End key moves to, or null for other keys. */
function targetIndex(key: string, current: number, count: number): number | null {
  if (NEXT_KEYS.has(key)) return (current + 1) % count;
  if (PREVIOUS_KEYS.has(key)) return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

function tabId(id: StepId): string {
  return `how-tab-${id}`;
}

/**
 * The five steps as tabs beside one animated stage. The stage plays the
 * active step's scene when it scrolls into view and moves on to the next
 * step on a timer; hovering or focusing the steps holds the timer, and a
 * step can be picked by click or arrow keys. Under reduced motion nothing
 * advances by itself and each scene shows its finished state.
 */
export function Stepper() {
  const { steps: stepCopy, stepListLabel } = useContent().how;
  const steps = STEP_IDS.map((id) => ({ id, ...stepCopy[id] }));
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const tabs = useRef(new Map<StepId, HTMLButtonElement>());
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const inView = useInView(panel, { amount: PLAY_IN_VIEW_AMOUNT });
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const width = useElementWidth(panel);

  const playing = inView && pageVisible;
  const advancing = playing && !held && !reduceMotion;
  // Each time the stage comes back into view the scene starts over.
  const [plays, setPlays] = useState(0);
  const [wasPlaying, setWasPlaying] = useState(playing);
  if (playing !== wasPlaying) {
    setWasPlaying(playing);
    if (playing) setPlays((count) => count + 1);
  }

  useEffect(() => {
    progress.set(reduceMotion ? 1 : 0);
  }, [active, plays, reduceMotion, progress]);

  useEffect(() => {
    if (!advancing) return;
    const controls = animate(progress, 1, {
      duration: (1 - progress.get()) * STEP_SECONDS,
      ease: "linear",
      onComplete: () => setActive((current) => (current + 1) % STEP_IDS.length),
    });
    return () => controls.stop();
  }, [advancing, active, plays, progress]);

  // On narrow screens the steps are one scrolling row: keep the active one in sight.
  useEffect(() => {
    const row = list.current;
    const tab = tabs.current.get(STEP_IDS[active]);
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  }, [active, reduceMotion]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = targetIndex(event.key, active, STEP_IDS.length);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current.get(STEP_IDS[next])?.focus();
  }

  function onPointer(event: PointerEvent<HTMLDivElement>, inside: boolean) {
    if (event.pointerType === "mouse") setHeld(inside);
  }

  const step = steps[active];
  const narrow = width !== null && width < NARROW_BELOW_PX;
  const layout = narrow ? STAGE_LAYOUT.narrow : STAGE_LAYOUT.wide;
  const scale = width === null ? null : Math.min(width / layout.width, MAX_SCALE);

  return (
    <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)] lg:items-center">
      <div
        ref={list}
        role="tablist"
        aria-label={stepListLabel}
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        onPointerEnter={(event) => onPointer(event, true)}
        onPointerLeave={(event) => onPointer(event, false)}
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setHeld(false)}
        className="scrollbar-none relative -mx-gutter flex gap-2 overflow-x-auto px-gutter max-lg:pb-1 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0"
      >
        {steps.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              ref={(element) => {
                if (element) tabs.current.set(item.id, element);
                else tabs.current.delete(item.id);
              }}
              type="button"
              role="tab"
              id={tabId(item.id)}
              aria-selected={selected}
              aria-controls={PANEL_ID}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                // A step picked by hand can be felt on a phone.
                if (!selected) hapticTap();
                setActive(index);
              }}
              className={cn(
                "group relative shrink-0 cursor-pointer rounded-full text-left transition-[background-color,box-shadow] duration-300 lg:rounded-2xl",
                "px-4 py-2.5 lg:px-5 lg:py-4",
                selected ? "bg-card shadow-card" : "hover:bg-fg/4",
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold tabular-nums transition-colors duration-300",
                    selected ? "bg-blue text-white" : "bg-accent-soft text-accent-ink",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "text-[1.0625rem] font-semibold tracking-[-0.02em] transition-colors duration-300 lg:text-xl",
                    selected ? "text-fg" : "text-muted group-hover:text-fg",
                  )}
                >
                  {item.title}
                </span>
              </span>
              {/* The sentence opens under the active step on wide screens. */}
              <span
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo max-lg:hidden",
                  selected ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <span className="overflow-hidden">
                  <span className="block pt-2 pb-1 pl-10 text-[0.9375rem] leading-relaxed text-muted">{item.body}</span>
                </span>
              </span>
              {selected ? <ProgressLine progress={progress} className="inset-x-4 bottom-0 lg:inset-x-5" /> : null}
            </button>
          );
        })}
      </div>

      <p className="min-h-[3.25rem] text-[0.9375rem] leading-relaxed text-muted lg:hidden">{step.body}</p>

      <div className="relative">
        {/* A soft blue light behind the stage. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10 rounded-full bg-blue-bright/28 blur-[90px]"
        />
        <div
          ref={panel}
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={tabId(step.id)}
          data-theme="dark"
          data-idle={!playing}
          className="relative overflow-hidden rounded-3xl bg-[radial-gradient(120%_90%_at_70%_0%,#0d4f86_0%,#082c4b_48%,#05233c_100%)] shadow-lift"
          style={{ height: layout.height * (scale ?? 1) }}
        >
          <div aria-hidden="true" className="dot-field absolute inset-0 text-white/20" />
          <div
            className="absolute top-0 left-1/2 origin-top transition-opacity duration-300"
            style={{
              width: layout.width,
              height: layout.height,
              marginLeft: -layout.width / 2,
              transform: `scale(${scale ?? 1})`,
              opacity: scale === null ? 0 : 1,
            }}
          >
            <StagePlayer key={`${step.id}-${plays}`} stage={STAGES[step.id]} playing={playing} narrow={narrow} />
          </div>
        </div>
      </div>
    </div>
  );
}
