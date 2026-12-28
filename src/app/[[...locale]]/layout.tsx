import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/content";
import { DEFAULT_LOCALE, LOCALES, localeFromSegments } from "@/content/locales";
import { site } from "@/content/site";
import { fontVariables } from "../fonts";
import "../globals.css";

/** Open Graph's name for each language. */
const OPEN_GRAPH_LOCALES = { hy: "hy_AM", en: "en_US" } as const;

interface RouteProps {
  /** Empty for the default language, otherwise the language code. */
  params: Promise<{ locale?: string[] }>;
}

/** One page per language: "/" and "/<code>/". Nothing else exists. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale: locale === DEFAULT_LOCALE ? [] : [locale] }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const locale = localeFromSegments((await params).locale);
  if (!locale) return {};
  const { meta } = getContent(locale);
  return {
    // The browser tab shows the name alone; link previews add the tagline.
    title: site.name,
    description: meta.description,
    applicationName: site.name,
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: OPEN_GRAPH_LOCALES[locale],
      title: `${site.name} — ${meta.tagline}`,
      description: meta.description,
    },
  };
}

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "light",
};

/** Root document: language, fonts, global styles and the default light theme. */
export default async function RootLayout({ children, params }: RouteProps & { children: React.ReactNode }) {
  const locale = localeFromSegments((await params).locale);
  if (!locale) notFound();

  return (
    <html lang={locale} data-theme="light" className={fontVariables}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">{children}</body>
    </html>
  );
}
