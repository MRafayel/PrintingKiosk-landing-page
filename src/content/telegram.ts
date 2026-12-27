import { site } from "./site";

/** Copy of the Telegram section and its chat demo. */
export const telegram = {
  eyebrow: "Telegram",
  title: "Send it before you get there.",
  lead: "On the bus, at your desk, in the queue for coffee: forward a PDF to our bot and it waits for you at the kiosk.",
  steps: [
    "Send or forward a PDF to the bot.",
    "It keeps the file for 10 minutes and gives you a code.",
    "At the kiosk, scan the code on the screen and type yours.",
  ],
  cta: { href: site.telegramUrl, label: "Open the bot" },
  note: "Up to 5 files at a time. Delete them yourself whenever you like.",
  chat: {
    botName: site.name,
    botStatus: "bot",
    file: { name: "Contract.pdf", size: "184 KB" },
    receiving: "receiving…",
    statusTitle: "1 file is waiting",
    pages: "3 pages",
    codeLabel: "Your code",
    code: "705 287",
    copy: "Copy",
    copied: "Copied",
    keptUntil: "Kept for 10 minutes",
    remove: "Delete all files",
    sent: "Sent to the kiosk: 1 file",
    placeholder: "Message",
  },
} as const;
