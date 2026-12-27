import { sectionIds } from "./site";

/** Copy of the hero. The headline reads "Print your <word> in about a minute." */
export const hero = {
  eyebrow: "Self-service printing",
  headline: {
    before: "Print your",
    /** The first word is the canonical one: what search engines and screen readers get. */
    words: ["documents", "contract", "CV", "tickets", "homework", "invoice"],
    after: "in about a minute.",
  },
  lead: "Scan the code on the kiosk, pick a file on your phone, pay by card and take your pages. No app, no USB stick, nobody to ask.",
  primary: { href: `#${sectionIds.how}`, label: "See how it works" },
  secondary: { href: `#${sectionIds.telegram}`, label: "Send files from Telegram" },
  /** What the kiosk screen in the picture says while it plays its loop. */
  screen: {
    scanTitle: "Scan with your phone",
    arrivingTitle: "Your files are arriving",
    printingTitle: "Printing your documents",
    doneTitle: "Take your papers",
    files: ["Contract.pdf", "Invoice.docx"],
    ready: "Ready",
  },
  imageAlt:
    "A free-standing printing kiosk with a tall touchscreen, a card terminal below it and a tray where the pages come out.",
} as const;

/** Short facts that scroll past under the hero. */
export const heroFacts = [
  "No app to install",
  "PDF and Word",
  "A4, black and white",
  "Pay by card",
  "Receipt on your phone",
  "Հայերեն · Русский · English",
  "Files deleted after printing",
  "One side or two",
] as const;
