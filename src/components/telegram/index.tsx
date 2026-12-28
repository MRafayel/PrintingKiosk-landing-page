import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TelegramPlane } from "@/components/ui/telegram-plane";
import { Reveal } from "@/components/ui/reveal";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Content } from "@/content/schema";
import { sectionIds, site } from "@/content/site";
import { ChatDemo } from "./chat-demo";

const TITLE_ID = "telegram-title";

/** The Telegram hand-off: send a file ahead, get a code, type it at the kiosk. */
export function Telegram({ content: telegram }: { content: Content["telegram"] }) {
  return (
    <Section id={sectionIds.telegram} seam="navy" aria-labelledby={TITLE_ID} className="overflow-clip">
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-blue/20" />
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-[8%] -z-10 size-[34rem] -translate-y-1/2 rounded-full bg-blue-bright/18 blur-[120px]"
      />
      <Container>
        <ScrollFade className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <div>
            <SectionHeading title={telegram.title} titleId={TITLE_ID} lead={telegram.lead} />
            <Reveal delay={80}>
              <ol className="mt-9 flex flex-col gap-4">
                {telegram.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-4 text-[1.0625rem] text-fg/90">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-[0.8125rem] font-bold text-accent-ink tabular-nums">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 max-sm:flex-col max-sm:text-center">
                <ButtonLink href={site.telegramUrl}>
                  <TelegramPlane trigger="hover" className="size-[1.3em]" />
                  {telegram.cta}
                </ButtonLink>
                <p className="max-w-[17rem] text-sm text-faint">{telegram.note}</p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={120}>
            <ChatDemo />
          </Reveal>
        </ScrollFade>
      </Container>
    </Section>
  );
}
