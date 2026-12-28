import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { TelegramPlane } from "@/components/ui/telegram-plane";
import type { FaqIcon } from "@/content/schema";

/**
 * The small pictures beside the questions. Each is still at rest and plays
 * its own little scene, once, when its question (the nearest `group/faq`)
 * becomes the open one: the page prints line by line, an upload arrow
 * rises into the phone, the card sends its contactless waves, the shield
 * is ticked, the refund arrow is drawn, and the Telegram plane rolls
 * through the wind. Under reduced motion they stay still.
 *
 * A scene waits until the card has finished opening and the tile has grown
 * (`OPENED_MS`), so it is not lost in that movement. Each moving part is
 * given its own start time within the scene.
 */

/** How long after a question opens its picture starts to move: the card's own opening takes this long. */
const OPENED_MS = 450;

/** Starts a part of a scene `after` ms into it. */
function startsAt(after: number): CSSProperties {
  return { animationDelay: `${OPENED_MS + after}ms` };
}

/** Shared frame: 24px grid, line art in the current colour. */
function Frame({ children, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/** A stroke that is drawn from its start to its end as the question opens. Needs `pathLength={1}`. */
const DRAWN = "[stroke-dasharray:1_3] group-data-[role=active]/faq:animate-icon-draw";

/** A sheet whose lines of text are printed one after another. */
function FileMark() {
  return (
    <Frame>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M9 12h6" pathLength={1} className={DRAWN} style={startsAt(0)} />
      <path d="M9 15h6" pathLength={1} className={DRAWN} style={startsAt(220)} />
      <path d="M9 18h3.5" pathLength={1} className={DRAWN} style={startsAt(440)} />
    </Frame>
  );
}

/** A phone sending a file: the arrow rises into its screen. */
function PhoneMark() {
  return (
    <Frame>
      <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
      <g className="group-data-[role=active]/faq:animate-icon-rise" style={startsAt(0)}>
        <path d="M12 15.5V9" />
        <path d="m9.3 11.6 2.7-2.7 2.7 2.7" />
      </g>
    </Frame>
  );
}

/** A wave leaving the card towards the reader. */
const WAVE = "group-data-[role=active]/faq:animate-icon-wave";

/** A card paying without contact: it leans in and its waves go out, nearest first. */
function CardMark() {
  return (
    <Frame>
      <g className="group-data-[role=active]/faq:animate-icon-lean" style={startsAt(0)}>
        <rect x="1.8" y="7.5" width="13.2" height="9.6" rx="2.2" />
        <path d="M1.8 11.300h13.200M4.8 14.300h2.8" />
      </g>
      <path d="M18 9.9a3.7 3.7 0 0 1 0 5.2" className={WAVE} style={startsAt(120)} />
      <path d="M20.4 7.9a6.6 6.6 0 0 1 0 9.2" className={WAVE} style={startsAt(340)} />
    </Frame>
  );
}

/** A shield whose tick is drawn: checked. */
function ShieldMark() {
  return (
    <Frame>
      <path d="M12 2.8 20 6v6c0 4.6-3.2 7.9-8 9.200C7.2 19.9 4 16.6 4 12V6Z" />
      <path d="m8.8 12.2 2.3 2.3 4.1-4.6" pathLength={1} className={DRAWN} style={startsAt(100)} />
    </Frame>
  );
}

/** Money on its way back: the arrow is drawn from its tail round to its head. */
function RefundMark() {
  return (
    <Frame>
      <path d="M8 20h6.5a5.5 5.5 0 0 0 0-11H4" pathLength={1} className={DRAWN} style={startsAt(0)} />
      <path d="M8 5 4 9l4 4" pathLength={1} className={DRAWN} style={startsAt(420)} />
    </Frame>
  );
}

/** Telegram's mark in flight (see <TelegramPlane>), setting off once the card has opened. */
function TelegramMark() {
  return <TelegramPlane trigger="open" delayMs={OPENED_MS} className="size-[1.25em]" />;
}

const MARKS: Record<FaqIcon, () => ReactNode> = {
  file: FileMark,
  phone: PhoneMark,
  card: CardMark,
  shield: ShieldMark,
  refund: RefundMark,
  telegram: TelegramMark,
};

/**
 * The picture for a question, in its tile: small and soft blue while the
 * question is folded, larger and filled with blue once it is open.
 */
export function FaqMark({ icon }: { icon: FaqIcon }) {
  const Mark = MARKS[icon];
  return (
    <span
      className={[
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-accent-soft text-[1.375rem] text-accent-ink",
        "transition-[width,height,font-size,border-radius,background-color,color] duration-500 ease-out-expo",
        "group-data-[role=active]/faq:size-14 group-data-[role=active]/faq:rounded-2xl group-data-[role=active]/faq:bg-blue",
        "group-data-[role=active]/faq:text-[1.875rem] group-data-[role=active]/faq:text-white",
      ].join(" ")}
    >
      <Mark />
    </span>
  );
}
