"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { getContent } from "@/content";
import { DEFAULT_LOCALE, LOCALES, localePath, type Locale } from "@/content/locales";
import { PrintedZero } from "./printed-zero";

const noSubscription = () => () => {};

/** The language of the address being looked at: one "not found" file serves them all. */
function localeOfAddress(): Locale {
  const first = window.location.pathname.split("/")[1];
  return LOCALES.find((locale) => locale === first) ?? DEFAULT_LOCALE;
}

/**
 * The "page not found" page: the mark in the corner, a huge "404" whose
 * zero is being printed on a sheet of paper (see <PrintedZero>), one line
 * that says what happened, and the way home.
 */
export function NotFound() {
  const locale = useSyncExternalStore(noSubscription, localeOfAddress, () => DEFAULT_LOCALE);
  const { notFound } = getContent(locale);
  const home = localePath(locale);

  // The file is served with the default language's `lang`; correct it for the others.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main data-theme="dark" className="relative isolate flex min-h-dvh flex-1 flex-col overflow-clip bg-canvas text-fg">
      <div aria-hidden="true" className="dot-field absolute inset-0 -z-10 text-white/15" />
      <div
        aria-hidden="true"
        className="absolute top-[42%] left-1/2 -z-10 h-[26rem] w-[min(52rem,100%)] -translate-1/2 rounded-full bg-blue/35 blur-[120px]"
      />
      <div className="px-gutter pt-6">
        <a href={home} aria-label={notFound.home} className="inline-flex rounded-full">
          <Logo tone="white" />
        </a>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-gutter pt-6 pb-16 text-center">
        <h1 className="sr-only">404</h1>
        <p
          aria-hidden="true"
          className="flex items-center justify-center gap-[0.06em] text-[clamp(5.5rem,24vw,19rem)] leading-none font-extrabold select-none"
        >
          <span>4</span>
          <PrintedZero />
          <span>4</span>
        </p>
        <p className="relative z-10 mt-[clamp(1.5rem,5vw,3.5rem)] text-[clamp(1.5rem,1.1rem+2vw,2.5rem)] leading-tight font-bold tracking-[-0.03em] text-balance">
          {notFound.title}
        </p>
        <ButtonLink href={home} variant="inverse" className="mt-8">
          {notFound.home}
        </ButtonLink>
      </div>
    </main>
  );
}
