import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { features } from "@/content/features";
import { sectionIds } from "@/content/site";
import { FeatureCard } from "./feature-card";
import { Languages } from "./languages";
import { Payment } from "./payment";
import { Playground } from "./playground";
import { Privacy } from "./privacy";
import { Speed } from "./speed";

const TITLE_ID = "features-title";

/** "Why it's easy": a grid of small live pictures, one promise each. The first is a working model. */
export function Features() {
  return (
    <Section id={sectionIds.features} aria-labelledby={TITLE_ID} className="bg-tint">
      <Container>
        <SectionHeading eyebrow={features.eyebrow} title={features.title} titleId={TITLE_ID} />
        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-2 lg:grid-cols-6">
          <Reveal className="md:col-span-2 lg:col-span-4">
            <FeatureCard title={features.playground.title} body={features.playground.body} className="h-full">
              <Playground />
            </FeatureCard>
          </Reveal>
          <Reveal delay={80} className="lg:col-span-2">
            <FeatureCard title={features.speed.title} body={features.speed.body} className="h-full">
              <Speed />
            </FeatureCard>
          </Reveal>
          <Reveal className="lg:col-span-2">
            <FeatureCard title={features.privacy.title} body={features.privacy.body} className="h-full">
              <Privacy />
            </FeatureCard>
          </Reveal>
          <Reveal delay={80} className="lg:col-span-2">
            <FeatureCard title={features.languages.title} body={features.languages.body} className="h-full">
              <Languages />
            </FeatureCard>
          </Reveal>
          <Reveal delay={160} className="md:col-span-2 lg:col-span-2">
            <FeatureCard title={features.payment.title} body={features.payment.body} className="h-full">
              <Payment />
            </FeatureCard>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
