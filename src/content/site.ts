/**
 * Facts that are the same in every language. The brand name, the bot
 * address and where the kiosk stands live here and nowhere else.
 */
const YANDEX_MAPS_URL = "https://yandex.com/maps/?pt=44.52978,40.20287&z=17&l=map";

export const site = {
  name: "EasyPrint",
  themeColor: "#0669b7",
  /** The Telegram bot that takes files ahead of a visit. */
  telegramUrl: "https://t.me/EasyPrintamBot",
  /** Where the kiosk stands, and the same place in each maps app. */
  location: {
    latitude: 40.20287,
    longitude: 44.52978,
    maps: [
      { name: "2GIS", href: "https://go.2gis.com/HP6Jf" },
      { name: "Google Maps", href: "https://www.google.com/maps/dir/?api=1&destination=40.20287,44.52978" },
      { name: "Yandex Maps", href: YANDEX_MAPS_URL },
    ],
    /** Where a press on the kiosk's pin leads. */
    pinHref: YANDEX_MAPS_URL,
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
