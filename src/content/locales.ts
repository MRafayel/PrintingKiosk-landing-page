/** Languages the page is published in. The first is the default and lives at "/". */
export const LOCALES = ["hy", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = LOCALES[0];

/** How each language names itself in the switch: short for the control, full for assistive tech. */
export const LOCALE_NAMES: Record<Locale, { short: string; full: string }> = {
  hy: { short: "Հայ", full: "Հայերեն" },
  en: { short: "Eng", full: "English" },
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** The page's address in a language: "/" for the default, "/<code>/" for the others. */
export function localePath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "/" : `/${locale}/`;
}

/** The language a route's path segments ask for, or null when they name no page. */
export function localeFromSegments(segments: string[] | undefined): Locale | null {
  if (!segments || segments.length === 0) return DEFAULT_LOCALE;
  const [code, ...rest] = segments;
  return rest.length === 0 && isLocale(code) && code !== DEFAULT_LOCALE ? code : null;
}
