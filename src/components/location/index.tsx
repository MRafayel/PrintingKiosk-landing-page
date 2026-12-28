import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { BLOCK_HALO, BandLight } from "@/components/ui/band-light";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Content } from "@/content/schema";
import { sectionIds } from "@/content/site";
import { KioskMap } from "./kiosk-map";
import { LocationCard } from "./location-card";

const TITLE_ID = "location-title";

/**
 * Where the kiosk stands: a map that flies in to the building, with a card
 * that holds the address and opens to the same place in each maps app.
 */
export function Location({ content }: { content: Content["location"] }) {
  return (
    <Section id={sectionIds.location} theme="dark" seam="white" aria-labelledby={TITLE_ID} className="overflow-clip">
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/15" />
      <BandLight className="top-[60%] h-[70%]" />
      <Container>
        <ScrollFade>
          <SectionHeading title={content.title} titleId={TITLE_ID} />
          <Reveal className="relative mt-10 sm:mt-14">
            <KioskMap className={`h-[22rem] sm:h-[28rem] lg:h-[34rem] ${BLOCK_HALO}`} />
            <LocationCard />
          </Reveal>
        </ScrollFade>
      </Container>
    </Section>
  );
}
