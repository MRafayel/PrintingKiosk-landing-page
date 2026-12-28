import { PaperSheet } from "@/components/ui/paper-sheet";
import { SEAM_CLASS, seamStyle } from "@/components/ui/section";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { FaqStack } from "./faq-stack";

const TITLE_ID = "faq-title";

/** A loose page: where it sits in the section, how it is turned and how fast it bobs. */
interface LoosePage {
  left: string;
  top: string;
  rotate: number;
  width: string;
  seconds: number;
}

/** On wide screens: four pages at the sides of the stack. */
const WIDE_PAGES: LoosePage[] = [
  { left: "5%", top: "20%", rotate: -16, width: "4.5rem", seconds: 7 },
  { left: "87%", top: "16%", rotate: 14, width: "5.5rem", seconds: 9 },
  { left: "11%", top: "66%", rotate: 10, width: "3.5rem", seconds: 8 },
  { left: "90%", top: "62%", rotate: -9, width: "4.25rem", seconds: 6.5 },
];

/**
 * On phones the stack fills the width, so there are two small pages, in the
 * free strip above it: one at each side of the upper arrow. Their tops are
 * lengths, not shares of the section, so they stay clear of the header
 * above and the cards below whatever the screen's height.
 */
const PHONE_PAGES: LoosePage[] = [
  { left: "8%", top: "5.5rem", rotate: -14, width: "3rem", seconds: 7 },
  { left: "76%", top: "4.5rem", rotate: 12, width: "3.5rem", seconds: 9 },
];

function LoosePages({ pages, className }: { pages: LoosePage[]; className: string }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 -z-10 ${className}`}>
      {pages.map((page) => (
        <PaperSheet
          key={page.left}
          width={page.width}
          className="absolute animate-bob"
          style={{
            left: page.left,
            top: page.top,
            rotate: `${page.rotate}deg`,
            animationDuration: `${page.seconds}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Questions and answers, one open at a time (see <FaqStack>). It is the
 * page's last section, so the two ways on (back to the steps, out to the
 * bot) sit under the questions. The section is a footer's height short of
 * a full screen: at the end of the page it and the footer fill the view.
 *
 * A few loose pages float beside the stack on wide screens and above it
 * on phones (nothing between: there is no room for them). They print
 * themselves full when hovered or touched (see <PaperSheet>).
 */
interface FaqProps {
  content: Content["faq"];
  /** The label of the button that opens the bot: the same words as in the Telegram section. */
  botLabel: string;
}

export function Faq({ content, botLabel }: FaqProps) {
  return (
    <section
      id={sectionIds.faq}
      data-theme="light"
      aria-labelledby={TITLE_ID}
      className={`relative isolate flex min-h-[calc(100svh-var(--spacing-footer))] items-center overflow-clip bg-canvas pt-[calc(var(--spacing-header)+1rem)] pb-8 text-fg ${SEAM_CLASS}`}
      style={seamStyle("navy")}
    >
      {/* A soft blue light behind the stack. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[26rem] w-[min(52rem,100%)] -translate-1/2 rounded-full bg-blue-bright/16 blur-[110px]"
      />
      <LoosePages pages={WIDE_PAGES} className="max-xl:hidden" />
      <LoosePages pages={PHONE_PAGES} className="sm:hidden" />
      <FaqStack titleId={TITLE_ID} content={content} botLabel={botLabel} />
    </section>
  );
}
