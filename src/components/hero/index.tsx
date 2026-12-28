import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TelegramPlane } from "@/components/ui/telegram-plane";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { PAPER_GUARD, PAPER_OBSTACLE } from "@/lib/paper-marks";
import { FactTicker } from "./fact-ticker";
import { HeroHeadline } from "./hero-headline";
import { KioskStage } from "./kiosk-stage";
import { PaperField } from "./paper-field";
import { PrintLoopProvider } from "./print-loop";

const TITLE_ID = "hero-title";

/**
 * The hero: the promise on the left, the kiosk on the right, and loose
 * pages adrift in the blue behind them. The pages stay in the background:
 * they bounce off the buttons and turn faint behind the text.
 */
export function Hero({ content }: { content: Content["hero"] }) {
  return (
    <section
      id={sectionIds.top}
      data-theme="dark"
      aria-labelledby={TITLE_ID}
      className="hero-sky relative isolate flex flex-col overflow-clip text-fg lg:min-h-[min(100svh,58rem)]"
    >
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/25" />
      <PaperField />
      <Container className="flex flex-1 items-center pt-[calc(var(--spacing-header)+2.75rem)] pb-14 lg:pb-16">
        {/* Already on screen when the page opens, so it only fades as it leaves. */}
        <ScrollFade
          arrive={false}
          className="grid w-full items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
        >
          <div className="@container reveal-stagger relative z-30 flex flex-col items-start">
            <div {...PAPER_GUARD} className="w-full">
              <HeroHeadline id={TITLE_ID} headline={content.headline} />
              <p className="mt-7 max-w-[34rem] text-lead text-muted">{content.lead}</p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col max-sm:items-center">
              <ButtonLink href={`#${sectionIds.how}`} variant="inverse" {...PAPER_OBSTACLE}>
                {content.primary}
                <ArrowRightIcon />
              </ButtonLink>
              <ButtonLink href={`#${sectionIds.telegram}`} variant="ghost" {...PAPER_OBSTACLE}>
                <TelegramPlane trigger="hover" className="size-[1.3em]" />
                {content.secondary}
              </ButtonLink>
            </div>
          </div>
          <PrintLoopProvider>
            <KioskStage imageAlt={content.imageAlt} screen={content.screen} />
          </PrintLoopProvider>
        </ScrollFade>
      </Container>
      <FactTicker facts={content.facts} />
    </section>
  );
}
