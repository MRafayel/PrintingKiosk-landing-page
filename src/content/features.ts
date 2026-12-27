/** Copy of the "why it's easy" grid. Each card is one sentence and one small live picture. */
export const features = {
  eyebrow: "Why it's easy",
  title: "Made to be quick and quiet.",
  playground: {
    title: "Set it your way",
    body: "Try it: the kiosk shows the same choices.",
    sidesLabel: "Paper sides",
    sides: ["Single-sided", "Double-sided"],
    copiesLabel: "Copies",
    fewer: "Decrease copies",
    more: "Increase copies",
    /** Pages of the sample document the playground prints. */
    pages: 6,
    maxCopies: 4,
    pagesWord: ["page", "pages"],
    copiesWord: ["copy", "copies"],
    sheetsWord: ["sheet", "sheets"],
    saved: (sheets: number) => `Double-sided uses ${sheets} fewer ${sheets === 1 ? "sheet" : "sheets"}.`,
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
    options: [
      { code: "hy", name: "Հայերեն", sample: "Տպեք հեռախոսից", action: "Սկսել" },
      { code: "ru", name: "Русский", sample: "Печать с телефона", action: "Начать печать" },
      { code: "en", name: "English", sample: "Print from your phone", action: "Start printing" },
    ],
  },
  payment: {
    title: "Card, then a receipt",
    body: "Pay on the terminal. The fiscal receipt goes to your phone.",
    paid: "Paid",
    receipt: "Receipt (PDF)",
  },
} as const;
