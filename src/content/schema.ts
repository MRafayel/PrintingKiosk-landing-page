/**
 * The shape of the page's copy. Every language file in `locales/` exports
 * one `Content`, so a missing or misspelt line fails the type check.
 *
 * The copy is plain data (no functions): the active language is handed from
 * the server to the browser as is. Lines with a number in them carry a
 * `{count}` placeholder (see `lib/format`).
 */

/** The five steps of a visit, in order. Each has its own animated stage. */
export const STEP_IDS = ["scan", "choose", "setup", "pay", "take"] as const;
export type StepId = (typeof STEP_IDS)[number];

/** Wording for one item and for several: "1 sheet", "3 sheets". */
export type Plural = readonly [one: string, many: string];

/** The small picture beside a question. */
export type FaqIcon = "file" | "phone" | "card" | "shield" | "refund" | "telegram";

export interface Content {
  meta: {
    /** After the name in the browser tab and in link previews. */
    tagline: string;
    description: string;
  };
  common: {
    skipToContent: string;
    /** Accessible name of the logo link. */
    home: string;
    /** Accessible name of the language switch. */
    language: string;
  };
  header: {
    /** Accessible name of the section links. */
    navLabel: string;
    how: string;
    features: string;
    location: string;
    faq: string;
    /** The header's one button, and its short form for phones. */
    action: string;
    actionShort: string;
  };
  hero: {
    /** Reads "<before> <word> <after>", one part per line. */
    headline: {
      before: string;
      /** The first word is the canonical one: what search engines and screen readers get. */
      words: string[];
      after: string;
    };
    lead: string;
    primary: string;
    secondary: string;
    /** What the kiosk screen in the picture says while it plays its loop. */
    screen: {
      scanTitle: string;
      arrivingTitle: string;
      printingTitle: string;
      doneTitle: string;
      files: [string, string];
    };
    imageAlt: string;
    /** Short facts that scroll past under the hero. */
    facts: string[];
  };
  how: {
    title: string;
    lead: string;
    stepListLabel: string;
    /** One word for the step, and one sentence for what the visitor does. */
    steps: Record<StepId, { title: string; body: string }>;
    /** Wording on the phone and kiosk screens inside the stages. */
    stage: {
      kioskName: string;
      phoneName: string;
      files: [{ name: string; pages: number }, { name: string; pages: number }];
      pages: Plural;
      scan: { kioskTitle: string; hints: [string, string, string]; found: string };
      choose: {
        phoneTitle: string;
        button: string;
        kioskTitle: string;
        sending: string;
        checking: string;
        ready: string;
        next: string;
      };
      setup: {
        kioskTitle: string;
        sides: [string, string];
        copies: string;
        pagesHint: string;
        next: string;
        phoneNote: string;
      };
      pay: { kioskTitle: string; total: string; tap: string; thanks: string; receipt: string; download: string };
      take: { printing: string; done: string; deleting: string; phoneNote: string };
    };
  };
  features: {
    title: string;
    playground: {
      title: string;
      sidesLabel: string;
      sides: [string, string];
      copiesLabel: string;
      fewer: string;
      more: string;
      pages: Plural;
      copies: Plural;
      sheets: Plural;
      /** How many sheets double-sided printing saves; `{count}` is the number. */
      saved: Plural;
      paper: string;
    };
    speed: { title: string; body: string; stages: [string, string, string, string]; unit: string };
    privacy: { title: string; body: string; file: string; checked: string; printed: string; deleted: string };
    languages: { title: string; body: string; label: string };
    payment: { title: string; body: string; paid: string; receipt: string };
  };
  telegram: {
    title: string;
    lead: string;
    steps: [string, string, string];
    cta: string;
    note: string;
    chat: {
      botStatus: string;
      file: { name: string; size: string };
      receiving: string;
      statusTitle: string;
      pages: string;
      codeLabel: string;
      code: string;
      copy: string;
      copied: string;
      keptUntil: string;
      remove: string;
      sent: string;
      placeholder: string;
    };
  };
  location: {
    title: string;
    /** The building the kiosk stands in, and its street address. */
    place: string;
    address: string;
    copyAddress: string;
    copied: string;
    /** Above the links that open the place in a maps app. */
    directions: string;
    /** Accessible name of the map, and of the kiosk's pin on it (a link to a maps app). */
    mapLabel: string;
    pinLabel: string;
    recenter: string;
    zoomIn: string;
    zoomOut: string;
    resetBearing: string;
    /** Shown over the map when a plain scroll or a one-finger drag reaches it. */
    scrollHintWindows: string;
    scrollHintMac: string;
    scrollHintTouch: string;
  };
  faq: {
    /** Names the section for assistive technology; it is not shown. */
    title: string;
    items: { icon: FaqIcon; question: string; answer: string }[];
    /** Accessible names of the arrows above and below the questions. */
    previous: string;
    next: string;
    /** The button under the questions that leads back to the steps. The one beside it, to the bot, is `telegram.cta`. */
    how: string;
  };
  /** The page shown for an address that matches nothing: one line and the button home. */
  notFound: { title: string; home: string };
  footer: { note: string };
}
