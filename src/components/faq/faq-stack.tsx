"use client";

import { animate, useInView, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon, ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";
import { ProgressLine } from "@/components/ui/progress-line";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { TelegramPlane } from "@/components/ui/telegram-plane";
import type { Content } from "@/content/schema";
import { sectionIds, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { hapticTap } from "@/lib/haptics";
import { usePageVisible } from "@/lib/use-page-visible";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { FaqMark } from "./faq-icons";

/** How long a question stays open before the next one opens by itself. */
const HOLD_SECONDS = 7;
/** Share of the stack that must be on screen for it to advance by itself. */
const PLAY_IN_VIEW_AMOUNT = 0.5;

/** Where an item is in the stack: open in the middle, folded beside the open one, or out of sight. */
type Role = "active" | "near" | "far";

const UNFOLD = "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo";

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-hairline-strong bg-white text-xl text-navy shadow-card transition-[background-color,border-color,color,scale] duration-200 hover:border-blue hover:bg-blue hover:text-white active:scale-[0.94]"
    >
      {children}
    </button>
  );
}

interface FaqStackProps {
  titleId: string;
  content: Content["faq"];
  /** The label of the button that opens the bot. */
  botLabel: string;
}

/**
 * The questions as a stack in the middle of the page: one is open with its
 * answer, the one before and the one after are folded into small rows
 * above and below it, and an arrow sits close above and below the stack.
 * A question's picture plays its scene as it opens.
 *
 * The questions form a ring: after the last comes the first again, so the
 * open question always has a row on each side and the arrows never run
 * out. In the page's HTML they stay in their own order; only where each is
 * drawn follows the ring.
 *
 * The stack moves by itself: a line along the bottom of the open question
 * fills while it is shown, then the next question opens. It waits, the
 * line with it, while the pointer or the keyboard focus is on it, while it
 * is off screen or the tab is hidden; under reduced motion it never moves
 * by itself and has no line. The arrows step through the questions by
 * hand, and pressing a folded row opens that question. Scrolling the page
 * does not move it. On a phone each change of question gives a short tap
 * (see `hapticTap`).
 *
 * Every answer stays in the page for search engines and screen readers.
 */
export function FaqStack({ titleId, content, botLabel }: FaqStackProps) {
  const { items } = content;
  const stack = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // The stack waits for the pointer and for the keyboard, tracked apart so one cannot release the
  // other. Only focus that came from the keyboard counts: a press with the mouse also focuses the
  // row, and that must not keep the stack waiting once the pointer has gone.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  const inView = useInView(stack, { amount: PLAY_IN_VIEW_AMOUNT });
  const pageVisible = usePageVisible();
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const count = items.length;
  const advancing = inView && pageVisible && !held && !reduceMotion;

  /** Opens a question by hand. On a phone the change can be felt as well as seen. */
  function show(index: number) {
    if (index === active) return;
    hapticTap();
    setActive(index);
  }

  // A newly opened question gets a full turn, however it was opened.
  useEffect(() => {
    progress.set(0);
  }, [active, progress]);

  // Fills the line from wherever it stopped, then opens the next question.
  useEffect(() => {
    if (!advancing) return;
    const controls = animate(progress, 1, {
      duration: (1 - progress.get()) * HOLD_SECONDS,
      ease: "linear",
      onComplete: () => {
        hapticTap();
        setActive((current) => (current + 1) % count);
      },
    });
    return () => controls.stop();
  }, [advancing, active, count, progress]);

  /**
   * How many places after the open question an item is on the ring: 0 for
   * the open one, 1 for the next, -1 for the one before, out to half the
   * ring each way.
   */
  const placeOf = (index: number): number => {
    const half = Math.floor(count / 2);
    return ((((index - active + half) % count) + count) % count) - half;
  };

  const roleOf = (place: number): Role => {
    if (place === 0) return "active";
    return Math.abs(place) === 1 ? "near" : "far";
  };

  const step = (by: number) => show((active + by + count) % count);

  return (
    // Only the stack and the buttons take the pointer, so the pages beside them can be hovered.
    <Container className="pointer-events-none">
      <ScrollFade>
        <h2 id={titleId} className="sr-only">
          {content.title}
        </h2>
        {/* A fixed height, so the buttons below hold still while the cards change: on larger screens,
            what is left of one screen after the header, the buttons and the footer. The arrows stay
            close to the cards and move with them. On phones the stack rests on the bottom of that
            space, so the lower arrow is always just above the buttons. */}
        <div
          ref={stack}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
          onBlur={(event) => setFocused(event.currentTarget.contains(event.relatedTarget))}
          className="pointer-events-auto mx-auto flex h-[35rem] max-w-[46rem] flex-col items-center justify-end gap-1.5 sm:h-[max(24rem,min(36.5rem,100svh-19rem))] sm:justify-center"
        >
          <ArrowButton label={content.previous} onClick={() => step(-1)}>
            <ChevronUpIcon />
          </ArrowButton>
          <dl className="flex w-full flex-col">
            {items.map((item, index) => {
              const place = placeOf(index);
              const role = roleOf(place);
              const open = role === "active";
              return (
                <div
                  key={item.question}
                  data-role={role}
                  // Drawn in ring order around the open question. Only folded-away items ever change sides.
                  style={{ order: place }}
                  className={cn(
                    "group/faq",
                    UNFOLD,
                    role === "far" ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
                    // Where the screen is too short for three rows, only the open question shows.
                    role === "near" && "sm:short:grid-rows-[0fr] sm:short:opacity-0",
                  )}
                >
                  {/* The padding leaves room for the card's shadow inside the clipping box. */}
                  <div inert={role === "far"} className="-mx-4 overflow-hidden px-4 sm:-mx-6 sm:px-6">
                    <div
                      className={cn(
                        "relative my-2 rounded-3xl border bg-white transition-[padding,scale,box-shadow,border-color,color] duration-500 ease-out-expo",
                        open
                          ? "border-hairline-strong p-5 shadow-card sm:p-9"
                          : "scale-[0.95] border-hairline px-5 py-3 text-muted hover:text-fg sm:py-3.5",
                      )}
                    >
                      <dt>
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => show(index)}
                          className={cn("flex w-full items-center gap-4 text-left", !open && "cursor-pointer")}
                        >
                          <FaqMark icon={item.icon} />
                          <span
                            className={cn(
                              "min-w-0 font-semibold tracking-[-0.02em] transition-[font-size] duration-500 ease-out-expo",
                              open ? "text-lg leading-snug text-balance sm:text-[1.625rem]" : "truncate text-base",
                            )}
                          >
                            {item.question}
                          </span>
                        </button>
                      </dt>
                      <dd className={cn(UNFOLD, open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                        <div className="overflow-hidden">
                          <p className="pt-4 text-[0.9375rem] leading-relaxed text-muted sm:pt-5 sm:text-lg">
                            {item.answer}
                          </p>
                        </div>
                      </dd>
                      {open && !reduceMotion ? (
                        <ProgressLine progress={progress} className="inset-x-7 bottom-0 sm:inset-x-10" />
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </dl>
          <ArrowButton label={content.next} onClick={() => step(1)}>
            <ChevronDownIcon />
          </ArrowButton>
        </div>
        <div className="pointer-events-auto mx-auto mt-4 flex w-fit max-w-full flex-wrap justify-center gap-3 sm:mt-7">
          <ButtonLink href={`#${sectionIds.how}`}>
            {content.how}
            <ArrowRightIcon />
          </ButtonLink>
          <ButtonLink href={site.telegramUrl} variant="ghost">
            <TelegramPlane trigger="hover" className="size-[1.3em]" />
            {botLabel}
          </ButtonLink>
        </div>
      </ScrollFade>
    </Container>
  );
}
