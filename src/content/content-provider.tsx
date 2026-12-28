"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./locales";
import type { Content } from "./schema";

interface ContentValue {
  locale: Locale;
  content: Content;
}

const ContentContext = createContext<ContentValue | null>(null);

/** Hands the page's copy, in the language being shown, to the interactive parts of the page. */
export function ContentProvider({ locale, content, children }: ContentValue & { children: ReactNode }) {
  return <ContentContext.Provider value={{ locale, content }}>{children}</ContentContext.Provider>;
}

function useContentValue(): ContentValue {
  const value = useContext(ContentContext);
  if (!value) throw new Error("The page's copy is only available inside <ContentProvider>");
  return value;
}

/** The page's copy in the language being shown. */
export function useContent(): Content {
  return useContentValue().content;
}

/** The language being shown. */
export function useLocale(): Locale {
  return useContentValue().locale;
}
