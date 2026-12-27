import { Closing } from "@/components/closing";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Telegram } from "@/components/telegram";

/**
 * The page. Sections follow the visitor's questions in order: what is it,
 * how do I use it, why is it easy, can I prepare ahead, what else should I
 * know, and where do I start.
 */
export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-semibold text-navy shadow-lift transition-transform duration-200 focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
        <Telegram />
        <Faq />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
