"use client";

import { useContent, useLocale } from "@/content/content-provider";
import { LOCALES, LOCALE_NAMES, localePath } from "@/content/locales";
import { cn } from "@/lib/cn";

/**
 * The page's languages side by side, the current one filled in. Each is a
 * plain link to that language's page, so it works without JavaScript and
 * search engines can follow it.
 */
export function LanguageSwitch() {
  const current = useLocale();
  const { common } = useContent();

  return (
    <nav aria-label={common.language}>
      <ul className="flex items-center rounded-full border border-hairline p-0.5">
        {LOCALES.map((locale) => {
          const active = locale === current;
          return (
            <li key={locale}>
              <a
                href={localePath(locale)}
                hrefLang={locale}
                lang={locale}
                aria-label={LOCALE_NAMES[locale].full}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-full px-2.5 text-[0.8125rem] font-semibold transition-colors duration-200",
                  active ? "bg-fg/14 text-fg" : "text-fg/65 hover:text-fg",
                )}
              >
                {LOCALE_NAMES[locale].short}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
