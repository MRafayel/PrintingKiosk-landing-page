import { PaperSheet } from "@/components/ui/paper-sheet";

/** Where each still page sits (as a share of the hero) and how it is turned. */
const PAGES = [
  { left: "56%", top: "13%", rotate: -14, width: "4.5rem", opacity: 0.5 },
  { left: "90%", top: "18%", rotate: 18, width: "6rem", opacity: 0.85 },
  { left: "50%", top: "70%", rotate: 9, width: "3.5rem", opacity: 0.35 },
  { left: "92%", top: "68%", rotate: -8, width: "5rem", opacity: 0.6 },
] as const;

/**
 * The still version of the loose pages, for reduced motion and for
 * browsers without WebGL: a few sheets resting in the hero's sky, clear of
 * the copy and behind the kiosk.
 */
export function PaperStill() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden max-lg:hidden">
      {PAGES.map((page) => (
        <PaperSheet
          key={page.left}
          width={page.width}
          className="absolute"
          style={{ left: page.left, top: page.top, opacity: page.opacity, rotate: `${page.rotate}deg` }}
        />
      ))}
    </div>
  );
}
