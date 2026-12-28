import { PaperSheet } from "@/components/ui/paper-sheet";
import { SEAM_CLASS, seamStyle } from "@/components/ui/section";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { FaqStack } from "./faq-stack";

const TITLE_ID = "faq-title";

/** Loose pages at the sides of the stack: where each sits, how it is turned and how fast it bobs. */
const PAGES = [
  { left: "5%", top: "20%", rotate: -16, width: "4.5rem", seconds: 7 },
  { left: "87%", top: "16%", rotate: 14, width: "5.5rem", seconds: 9 },
  { left: "11%", top: "66%", rotate: 10, width: "3.5rem", seconds: 8 },
  { left: "90%", top: "62%", rotate: -9, width: "4.25rem", seconds: 6.5 },
] as const;

/**
 * Questions and answers, one open at a time (see <FaqStack>). It is the
 * page's last section, so the two ways on (back to the steps, out to the
 * bot) sit under the questions. The section is a footer's height short of
 * a full screen: at the end of the page it and the footer fill the view.
 *
 * On wide screens a few loose pages float at the sides; they print
 * themselves full when hovered (see <PaperSheet>).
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 max-xl:hidden">
        {PAGES.map((page) => (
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
      <FaqStack titleId={TITLE_ID} content={content} botLabel={botLabel} />
    </section>
  );
}
