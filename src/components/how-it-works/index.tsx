import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { howItWorks } from "@/content/how-it-works";
import { sectionIds } from "@/content/site";
import { Stepper } from "./stepper";

const TITLE_ID = "how-title";

/** "How it works": the five steps, each played out on a phone and the kiosk. */
export function HowItWorks() {
  return (
    <Section id={sectionIds.how} aria-labelledby={TITLE_ID}>
      <Container>
        <SectionHeading
          eyebrow={howItWorks.eyebrow}
          title={howItWorks.title}
          titleId={TITLE_ID}
          lead={howItWorks.lead}
        />
        <div className="mt-10 sm:mt-14">
          <Stepper />
        </div>
      </Container>
    </Section>
  );
}
