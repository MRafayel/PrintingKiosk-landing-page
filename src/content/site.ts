/**
 * Facts that are the same in every language. The brand name, the bot
 * address and where the kiosk stands live here and nowhere else.
 */
const LATITUDE = 40.20287;
const LONGITUDE = 44.52978;

const YANDEX_MAPS_URL = "https://yandex.com/maps/-/CXxyu-Ir";

/** A link that opens the kiosk's place in a maps app or on its website. */
export interface MapLink {
  name: string;
  href: string;
  /**
   * Set where the address is one a phone hands to an installed app, and the
   * app is the point. A phone does that for a link the visitor taps in the
   * tab they are in. In a tab opened for the link, some browsers (Chrome on
   * iPhone is one) load the website instead; that site then tries the app
   * by itself and the browser closes the tab, leaving nothing. So on phones
   * such a link opens in the same tab.
   */
  opensAppOnPhones?: boolean;
}

/** Yandex Maps and Yandex Navigator both take this address on a phone that has them. */
const YANDEX: MapLink = { name: "Yandex Maps", href: YANDEX_MAPS_URL, opensAppOnPhones: true };

const MAP_LINKS: readonly MapLink[] = [
  { name: "2GIS", href: "https://go.2gis.com/HP6Jf" },
  { name: "Google Maps", href: `https://www.google.com/maps/dir/?api=1&destination=${LATITUDE},${LONGITUDE}` },
  YANDEX,
];

export const site = {
  name: "EasyPrint",
  themeColor: "#0669b7",
  /** The Telegram bot that takes files ahead of a visit. */
  telegramUrl: "https://t.me/EasyPrintamBot",
  /** Where the kiosk stands, and the same place in each maps app. */
  location: {
    latitude: LATITUDE,
    longitude: LONGITUDE,
    maps: MAP_LINKS,
    /** Where a press on the kiosk's pin leads. */
    pin: YANDEX,
  },
} as const;

/** Anchors of the page's sections, in page order. */
export const sectionIds = {
  top: "top",
  how: "how",
  features: "features",
  telegram: "telegram",
  location: "location",
  faq: "faq",
} as const;

/**
 * The kiosk's welcome screen in each language it speaks. These are samples
 * of the product, shown as they are whatever language the page is in.
 */
export const kioskLanguages = [
  { code: "hy", name: "Հայերեն", sample: "Տպեք հեռախոսից", action: "Սկսել" },
  { code: "ru", name: "Русский", sample: "Печать с телефона", action: "Начать печать" },
  { code: "en", name: "English", sample: "Print from your phone", action: "Start printing" },
] as const;
