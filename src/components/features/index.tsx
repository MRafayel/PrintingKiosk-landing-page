import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { BLOCK_HALO, BandLight } from "@/components/ui/band-light";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { FeatureCard } from "./feature-card";
import { Languages } from "./languages";
import { Payment } from "./payment";
import { Playground } from "./playground";
import { Privacy } from "./privacy";
import { Speed } from "./speed";

const TITLE_ID = "features-title";

/** Each card's wrapper carries the card's light on phones, so it is given the card's corners. */
const CELL = `rounded-3xl ${BLOCK_HALO}`;

/** "Why it's easy": a grid of small live pictures, one promise each. The first is a working model. */
export function Features({ content: features }: { content: Content["features"] }) {
  return (
    <Section id={sectionIds.features} theme="dark" seam="white" aria-labelledby={TITLE_ID} className="overflow-clip">
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/15" />
      <BandLight className="top-[56%] h-[72%]" />
      <Container>
        <ScrollFade>
          <SectionHeading title={features.title} titleId={TITLE_ID} />
          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:mt-14 sm:gap-5 md:grid-cols-2 lg:grid-cols-6">
            <Reveal className={`${CELL} md:col-span-2 lg:col-span-4`}>
              <FeatureCard title={features.playground.title} className="h-full">
                <Playground />
              </FeatureCard>
            </Reveal>
            <Reveal delay={80} className={`${CELL} lg:col-span-2`}>
              <FeatureCard title={features.speed.title} body={features.speed.body} className="h-full">
                <Speed />
              </FeatureCard>
            </Reveal>
            <Reveal className={`${CELL} lg:col-span-2`}>
              <FeatureCard title={features.privacy.title} body={features.privacy.body} className="h-full">
                <Privacy />
              </FeatureCard>
            </Reveal>
            <Reveal delay={80} className={`${CELL} lg:col-span-2`}>
              <FeatureCard title={features.languages.title} body={features.languages.body} className="h-full">
                <Languages />
              </FeatureCard>
            </Reveal>
            <Reveal delay={160} className={`${CELL} md:col-span-2 lg:col-span-2`}>
              <FeatureCard title={features.payment.title} body={features.payment.body} className="h-full">
                <Payment />
              </FeatureCard>
            </Reveal>
          </div>
        </ScrollFade>
      </Container>
    </Section>
  );
}
