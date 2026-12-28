import { notFound } from "next/navigation";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Location } from "@/components/location";
import { Telegram } from "@/components/telegram";
import { getContent } from "@/content";
import { ContentProvider } from "@/content/content-provider";
import { localeFromSegments } from "@/content/locales";

/**
 * The page, in the language its address asks for. Sections follow the
 * visitor's questions in order: what is it, how do I use it, why is it
 * easy, can I prepare ahead, where is it, and what else should I know.
 * The questions end the page, with the two ways on beneath them; that
 * section and the footer together fill one screen.
 */
export default async function HomePage({ params }: { params: Promise<{ locale?: string[] }> }) {
  const locale = localeFromSegments((await params).locale);
  if (!locale) notFound();
  const content = getContent(locale);

  return (
    <ContentProvider locale={locale} content={content}>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-semibold text-navy shadow-lift transition-transform duration-200 focus-visible:translate-y-0"
      >
        {content.common.skipToContent}
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero content={content.hero} />
        <HowItWorks content={content.how} />
        <Features content={content.features} />
        <Telegram content={content.telegram} />
        <Location content={content.location} />
        <Faq content={content.faq} botLabel={content.telegram.cta} />
      </main>
      <SiteFooter content={content} />
    </ContentProvider>
  );
}
