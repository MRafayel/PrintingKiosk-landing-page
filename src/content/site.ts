/**
 * Facts about the site as a whole. The brand name, the bot address and the
 * section anchors live here and nowhere else.
 */
export const site = {
  name: "EasyPrint",
  tagline: "Print your documents in about a minute",
  description:
    "A self-service printing kiosk. Scan the code with your phone, pick your files, pay by card and take your pages. No app, no computer, no waiting.",
  themeColor: "#0669b7",
  /** The Telegram bot that takes files ahead of a visit. */
  telegramUrl: "https://t.me/EasyPrintamBot",
  footerNote: "Self-service document printing.",
} as const;

/** Anchors of the page's sections, in page order. */
export const sectionIds = {
  top: "top",
  how: "how",
  features: "features",
  telegram: "telegram",
  faq: "faq",
} as const;

/** Links shown in the header and the footer. */
export const navLinks = [
  { href: `#${sectionIds.how}`, label: "How it works" },
  { href: `#${sectionIds.features}`, label: "Why it's easy" },
  { href: `#${sectionIds.faq}`, label: "Questions" },
] as const;

/** The header's one button. */
export const headerAction = { href: `#${sectionIds.telegram}`, label: "Send from Telegram" } as const;
