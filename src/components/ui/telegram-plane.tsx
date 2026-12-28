import { cn } from "@/lib/cn";

/** What sets the plane flying. Each needs the matching `group` on an ancestor. */
const TRIGGERS = {
  /** While the button it sits in (the nearest `group`) is hovered. */
  hover: { plane: "group-hover:animate-plane-roll", streak: "group-hover:animate-plane-streak" },
  /**
   * In the header. On phones, where nothing can be hovered, it flies without
   * stopping; on larger screens, while the button is hovered.
   */
  header: {
    plane: "max-sm:animate-plane-roll-loop sm:group-hover:animate-plane-roll",
    streak: "max-sm:animate-plane-streak-loop sm:group-hover:animate-plane-streak",
  },
  /** When the question it belongs to (the nearest `group/faq`) opens. */
  open: {
    plane: "group-data-[role=active]/faq:animate-plane-roll",
    streak: "group-data-[role=active]/faq:animate-plane-streak",
  },
} as const;

/** The three streaks of air, and how long after the plane starts each one sets off. */
const STREAKS = [
  { d: "M9.6 5.2 5.4 7.9", after: 0 },
  { d: "M20.4 12.9l-3.2 2.1", after: 190 },
  { d: "M12.6 18.6l-3.7 2.4", after: 360 },
] as const;

interface TelegramPlaneProps {
  trigger: keyof typeof TRIGGERS;
  /** How long after the trigger the flight starts, in ms. */
  delayMs?: number;
  /** Size it with a `size-*` class; it is drawn in the current colour. */
  className?: string;
}

/**
 * Telegram's mark, able to fly, as on the product's upload page: the plane
 * rolls once about its heading (up and to the right) while streaks of air
 * slide back along the same line, one after another. At rest it is the
 * plain mark. Under reduced motion it stays still.
 *
 * In the header on phones it keeps flying, at the upload page's own pace.
 */
export function TelegramPlane({ trigger, delayMs = 0, className }: TelegramPlaneProps) {
  const classes = TRIGGERS[trigger];
  return (
    // Cropped close around the plane, so it fills its box like the other icons.
    <svg viewBox="2.45 4.1 17 17" aria-hidden="true" focusable="false" className={cn("size-[1em] shrink-0", className)}>
      <g fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round">
        {STREAKS.map((streak) => (
          <path
            key={streak.d}
            d={streak.d}
            className={cn("opacity-0", classes.streak)}
            style={{ animationDelay: `${delayMs + streak.after}ms` }}
          />
        ))}
      </g>
      <path
        fill="currentColor"
        className={cn("origin-[62%_46%] [transform-box:fill-box]", classes.plane)}
        style={{ animationDelay: `${delayMs}ms` }}
        d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"
      />
    </svg>
  );
}
