import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Armenian } from "next/font/google";
import { notFound } from "next/navigation";
import { getContent } from "@/content";
import { DEFAULT_LOCALE, LOCALES, localeFromSegments } from "@/content/locales";
import { site } from "@/content/site";
import "../globals.css";

/** Variable Inter with its optical-size axis, so large headings get the display cut. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  axes: ["opsz"],
  display: "swap",
});

/** Inter has no Armenian letters; these stand in for them, in every weight. */
const armenian = Noto_Sans_Armenian({
  variable: "--font-armenian",
  subsets: ["armenian"],
  display: "swap",
});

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
    <html lang={locale} data-theme="light" className={`${inter.variable} ${armenian.variable}`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">{children}</body>
    </html>
  );
}
