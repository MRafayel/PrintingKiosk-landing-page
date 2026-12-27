import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon, TelegramIcon } from "@/components/ui/icons";
import { PaperSheet } from "@/components/ui/paper-sheet";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { closing } from "@/content/closing";

const TITLE_ID = "closing-title";

/** Loose pages around the card: where each sits, how it is turned and how fast it bobs. */
const PAGES = [
  { left: "6%", top: "14%", rotate: -16, width: "4.25rem", seconds: 7 },
  { left: "84%", top: "10%", rotate: 14, width: "5.25rem", seconds: 9 },
  { left: "13%", top: "66%", rotate: 10, width: "3.25rem", seconds: 8 },
  { left: "88%", top: "62%", rotate: -9, width: "4rem", seconds: 6.5 },
] as const;

/** The last word: one promise and where to go next, on the hero's blue. */
export function Closing() {
  return (
    <Section aria-labelledby={TITLE_ID} className="pt-0">
      <Container>
        <Reveal
          data-theme="dark"
          className="hero-sky relative isolate overflow-hidden rounded-3xl px-6 py-16 text-center text-fg shadow-lift sm:px-10 sm:py-24"
        >
          <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/25" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 max-md:hidden">
            {PAGES.map((page) => (
              <PaperSheet
                key={page.left}
                width={page.width}
                className="absolute animate-bob opacity-90"
                style={{
                  left: page.left,
                  top: page.top,
                  rotate: `${page.rotate}deg`,
                  animationDuration: `${page.seconds}s`,
                }}
              />
            ))}
          </div>
          <h2 id={TITLE_ID} className="mx-auto max-w-[18ch] text-title">
            {closing.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[32rem] text-lead text-muted">{closing.body}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href={closing.primary.href} variant="inverse">
              {closing.primary.label}
              <ArrowRightIcon />
            </ButtonLink>
            <ButtonLink href={closing.secondary.href} variant="ghost">
              <TelegramIcon className="text-[1.15em]" />
              {closing.secondary.label}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
