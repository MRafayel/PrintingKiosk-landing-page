import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { faq } from "@/content/faq";
import { sectionIds } from "@/content/site";
import { FaqItem } from "./faq-item";

const TITLE_ID = "faq-title";

/** Questions and answers. The first one starts open, so the pattern explains itself. */
export function Faq() {
  return (
    <Section id={sectionIds.faq} aria-labelledby={TITLE_ID}>
      <Container className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]">
        <SectionHeading
          eyebrow={faq.eyebrow}
          title={faq.title}
          titleId={TITLE_ID}
          className="lg:sticky lg:top-[calc(var(--spacing-header)+2rem)] lg:self-start"
        />
        <Reveal delay={80} className="border-t border-hairline">
          {faq.items.map((item, index) => (
            <FaqItem key={item.question} question={item.question} answer={item.answer} defaultOpen={index === 0} />
          ))}
        </Reveal>
      </Container>
    </Section>
  );
}
