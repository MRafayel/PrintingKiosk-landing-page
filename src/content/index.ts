import type { Locale } from "./locales";
import { en } from "./locales/en";
import { hy } from "./locales/hy";
import type { Content } from "./schema";

const CONTENT: Record<Locale, Content> = { hy, en };

/** The page's copy in one language. To add a language: a file in `locales/`, a line here and one in `locales.ts`. */
export function getContent(locale: Locale): Content {
  return CONTENT[locale];
}
