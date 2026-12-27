import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ArrowRightIcon, TelegramIcon } from "@/components/ui/icons";
import { hero } from "@/content/hero";
import { sectionIds } from "@/content/site";
import { FactTicker } from "./fact-ticker";
import { GuardedCopy } from "./guarded-copy";
import { HeroHeadline } from "./hero-headline";
import { KioskStage } from "./kiosk-stage";
import { PaperField } from "./paper-field";
import { PrintLoopProvider } from "./print-loop";

const TITLE_ID = "hero-title";

/**
 * The hero: the promise on the left, the kiosk on the right, and the pages
 * it prints drifting across the blue between them. One loop drives the
 * kiosk's screen and the pages (see <PrintLoopProvider>).
 */
export function Hero() {
  return (
    <section
      id={sectionIds.top}
      data-theme="dark"
      aria-labelledby={TITLE_ID}
      className="hero-sky relative isolate flex flex-col overflow-clip text-fg lg:min-h-[min(100svh,58rem)]"
    >
      <PrintLoopProvider>
        <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/25" />
        <PaperField />
        <Container className="grid flex-1 items-center gap-x-10 gap-y-12 pt-[calc(var(--spacing-header)+2.75rem)] pb-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pb-16">
          <GuardedCopy className="@container reveal-stagger relative z-30 flex flex-col items-start">
            <Eyebrow>{hero.eyebrow}</Eyebrow>
            <div className="mt-6 w-full">
              <HeroHeadline id={TITLE_ID} />
            </div>
            <p className="mt-7 max-w-[34rem] text-lead text-muted">{hero.lead}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={hero.primary.href} variant="inverse">
                {hero.primary.label}
                <ArrowRightIcon />
              </ButtonLink>
              <ButtonLink href={hero.secondary.href} variant="ghost">
                <TelegramIcon className="text-[1.15em]" />
                {hero.secondary.label}
              </ButtonLink>
            </div>
          </GuardedCopy>
          <KioskStage />
        </Container>
        <FactTicker />
      </PrintLoopProvider>
    </section>
  );
}
