import { sectionIds, site } from "./site";

/** Copy of the closing call to action. */
export const closing = {
  title: "All you need is your phone.",
  body: "Find a kiosk, scan the code on the screen, and your pages are in your hand a minute later.",
  primary: { href: `#${sectionIds.how}`, label: "See how it works" },
  secondary: { href: site.telegramUrl, label: "Open the Telegram bot" },
} as const;
