import type { Content } from "../schema";

/** English. */
export const en: Content = {
  meta: {
    tagline: "Print your documents in about a minute",
    description:
      "A self-service printing kiosk. Scan the code with your phone, pick your files, pay by card and take your pages. No app, no computer, no waiting.",
  },
  common: {
    skipToContent: "Skip to content",
    home: "Home",
    language: "Language",
  },
  header: {
    navLabel: "Sections",
    how: "How it works",
    features: "Why it's easy",
    location: "Location",
    faq: "Questions",
    action: "Send from Telegram",
    actionShort: "Telegram",
  },
  hero: {
    headline: {
      before: "Print your",
      words: ["documents", "coursework", "contract", "CV", "tickets", "invoice"],
      after: "in about a minute.",
    },
    lead: "Scan the code on the kiosk, pick a file on your phone, pay by card and take your pages. No app, no USB stick, nobody to ask.",
    primary: "See how it works",
    secondary: "Send files from Telegram",
    screen: {
      scanTitle: "Scan with your phone",
      arrivingTitle: "Your files are arriving",
      printingTitle: "Printing your documents",
      doneTitle: "Take your papers",
      files: ["Contract.pdf", "Invoice.docx"],
    },
    imageAlt:
      "A free-standing printing kiosk with a tall touchscreen, a card terminal below it and a tray where the pages come out.",
    facts: [
      "No app to install",
      "PDF and Word",
      "A4, black and white",
      "Pay by card",
      "Receipt on your phone",
      "Հայերեն · Русский · English",
      "Files deleted after printing",
      "One side or two",
    ],
  },
  how: {
    title: "Five steps. One minute.",
    lead: "Everything happens on your own phone and the kiosk screen. You never hand your files to anyone.",
    stepListLabel: "Steps",
    steps: {
      scan: {
        title: "Scan",
        body: "Point your camera at the code on the kiosk. A page opens in your browser.",
      },
      choose: {
        title: "Choose",
        body: "Pick PDF or Word files from your phone. They show up on the kiosk, already checked.",
      },
      setup: {
        title: "Set up",
        body: "One side or two, how many copies, which pages to leave out.",
      },
      pay: {
        title: "Pay",
        body: "See the total, then tap your card on the terminal under the screen.",
      },
      take: {
        title: "Take",
        body: "Your pages come out. Your files are deleted.",
      },
    },
    stage: {
      kioskName: "Kiosk",
      phoneName: "Your phone",
      files: [
        { name: "Contract.pdf", pages: 3 },
        { name: "Invoice.docx", pages: 1 },
      ],
      pages: ["{count} page", "{count} pages"],
      scan: {
        kioskTitle: "Scan with your phone",
        hints: ["Scan the code", "Pick your files", "They appear here"],
        found: "Open upload page",
      },
      choose: {
        phoneTitle: "Upload the file you want to print",
        button: "Choose files",
        kioskTitle: "Your files are arriving",
        sending: "Sending",
        checking: "Checking",
        ready: "Ready",
        next: "Continue",
      },
      setup: {
        kioskTitle: "Choose print settings",
        sides: ["Single-sided", "Double-sided"],
        copies: "Copies",
        pagesHint: "Tap a page to leave it out",
        next: "Next: check and pay",
        phoneNote: "Continue on the kiosk",
      },
      pay: {
        kioskTitle: "Ready to pay",
        total: "Total",
        tap: "Tap your card on the terminal",
        thanks: "Thank you!",
        receipt: "Fiscal receipt",
        download: "Download receipt (PDF)",
      },
      take: {
        printing: "Printing your documents",
        done: "Take your papers",
        deleting: "Your files are being deleted",
        phoneNote: "Files deleted",
      },
    },
  },
  features: {
    title: "Made to be quick and quiet.",
    playground: {
      title: "Set it your way",
      body: "Try it: the kiosk shows the same choices.",
      sidesLabel: "Paper sides",
      sides: ["Single-sided", "Double-sided"],
      copiesLabel: "Copies",
      fewer: "Decrease copies",
      more: "Increase copies",
      pages: ["{count} page", "{count} pages"],
      copies: ["{count} copy", "{count} copies"],
      sheets: ["{count} sheet", "{count} sheets"],
      saved: ["Double-sided uses {count} fewer sheet.", "Double-sided uses {count} fewer sheets."],
      paper: "A4 · black & white",
    },
    speed: {
      title: "About a minute",
      body: "From scanning the code to holding your pages.",
      stages: ["Scan", "Choose", "Pay", "Take"],
      unit: "sec",
    },
    privacy: {
      title: "Private by default",
      body: "Every file is checked for malware, then deleted minutes after your pages are out.",
      file: "Contract.pdf",
      checked: "Checked",
      printed: "Printed",
      deleted: "Deleted",
    },
    languages: {
      title: "Three languages",
      body: "The kiosk, the phone page and the bot all speak yours.",
      label: "Language",
    },
    payment: {
      title: "Card, then a receipt",
      body: "Pay on the terminal. The fiscal receipt goes to your phone.",
      paid: "Paid",
      receipt: "Receipt (PDF)",
    },
  },
  telegram: {
    title: "Send it before you get there.",
    lead: "On the bus, at your desk, in the queue for coffee: forward a PDF to our bot and it waits for you at the kiosk.",
    steps: [
      "Send or forward a PDF to the bot.",
      "It keeps the file for 10 minutes and gives you a code.",
      "At the kiosk, scan the code on the screen and type yours.",
    ],
    cta: "Open the bot",
    note: "Up to 5 files at a time. Delete them yourself whenever you like.",
    chat: {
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
  },
  location: {
    title: "Here we are.",
    lead: "The kiosk is at the European University of Armenia.",
    place: "European University of Armenia",
    address: "10 Davit Anhaght St, Yerevan",
    copyAddress: "Copy address",
    copied: "Copied",
    directions: "Open in a map",
    mapLabel: "Map showing where the kiosk is",
    pinLabel: "Open in Yandex Maps",
    recenter: "Back to the kiosk",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetBearing: "Point north",
    scrollHintWindows: "Hold Ctrl and scroll to zoom the map",
    scrollHintMac: "Hold ⌘ and scroll to zoom the map",
    scrollHintTouch: "Use two fingers to move the map",
  },
  faq: {
    title: "Good to know.",
    items: [
      {
        icon: "file",
        question: "Which files can I print?",
        answer:
          "PDF and Word documents: up to 5 files per visit, 50 MB and 120 pages each. Pages print on A4 in black and white. Password-protected files are not accepted.",
      },
      {
        icon: "phone",
        question: "Do I need an app or an account?",
        answer:
          "No. Your phone's camera opens a page in your browser, and that page is all you need. There is nothing to install and nothing to sign up for.",
      },
      {
        icon: "card",
        question: "How do I pay?",
        answer:
          "By card, on the terminal right under the screen. You see the total before you pay. The fiscal receipt appears on the screen and you can save it to your phone.",
      },
      {
        icon: "shield",
        question: "What happens to my files?",
        answer:
          "Each file is checked for malware before it prints. Files are deleted a few minutes after your pages are out, and straight away if you cancel or walk off.",
      },
      {
        icon: "refund",
        question: "What if nothing prints?",
        answer:
          "If the printer fails, your payment is recorded for a refund. The operator's phone number is on the kiosk screen if you need a person.",
      },
      {
        icon: "telegram",
        question: "Can I send my files in advance?",
        answer:
          "Yes. Send a PDF to our Telegram bot. It keeps the file for 10 minutes and gives you a code to type when you scan the kiosk.",
      },
    ],
    previous: "Previous question",
    next: "Next question",
    how: "See how it works",
    telegram: "Open the Telegram bot",
  },
  footer: {
    note: "Self-service document printing.",
  },
};
