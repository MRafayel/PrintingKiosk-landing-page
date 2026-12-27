/** Identifier of a step; each has its own animated stage. */
export type StepId = "scan" | "choose" | "setup" | "pay" | "take";

export interface Step {
  id: StepId;
  /** One word: the name of the step. */
  title: string;
  /** One sentence: what the visitor does. */
  body: string;
}

export const howItWorks = {
  eyebrow: "How it works",
  title: "Five steps. One minute.",
  lead: "Everything happens on your own phone and the kiosk screen. You never hand your files to anyone.",
  stepListLabel: "Steps",
  steps: [
    {
      id: "scan",
      title: "Scan",
      body: "Point your camera at the code on the kiosk. A page opens in your browser.",
    },
    {
      id: "choose",
      title: "Choose",
      body: "Pick PDF or Word files from your phone. They show up on the kiosk, already checked.",
    },
    {
      id: "setup",
      title: "Set up",
      body: "One side or two, how many copies, which pages to leave out.",
    },
    {
      id: "pay",
      title: "Pay",
      body: "See the total, then tap your card on the terminal under the screen.",
    },
    {
      id: "take",
      title: "Take",
      body: "Your pages come out. Your files are deleted.",
    },
  ] satisfies Step[],
} as const;

/** Wording on the phone and kiosk screens inside the stages. */
export const stageCopy = {
  kioskName: "Kiosk",
  phoneName: "Your phone",
  files: [
    { name: "Contract.pdf", pages: 3 },
    { name: "Invoice.docx", pages: 1 },
  ],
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
} as const;
