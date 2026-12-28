import { Container } from "@/components/ui/container";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { Stepper } from "./stepper";

const TITLE_ID = "how-title";

/** "How it works": the five steps, each played out on a phone and the kiosk. */
export function HowItWorks({ content }: { content: Content["how"] }) {
  return (
    <Section id={sectionIds.how} seam="navy" aria-labelledby={TITLE_ID} className="overflow-clip">
      <Container>
        <ScrollFade>
          <SectionHeading title={content.title} titleId={TITLE_ID} lead={content.lead} />
          <div className="mt-10 sm:mt-14">
            <Stepper />
          </div>
        </ScrollFade>
      </Container>
    </Section>
  );
}
