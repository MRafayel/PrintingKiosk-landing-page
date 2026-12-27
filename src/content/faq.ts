/** Questions people ask at the kiosk, each answered in a sentence or two. */
export const faq = {
  eyebrow: "Questions",
  title: "Good to know.",
  items: [
    {
      question: "Which files can I print?",
      answer:
        "PDF and Word documents: up to 5 files per visit, 50 MB and 120 pages each. Pages print on A4 in black and white. Password-protected files are not accepted.",
    },
    {
      question: "Do I need an app or an account?",
      answer:
        "No. Your phone's camera opens a page in your browser, and that page is all you need. There is nothing to install and nothing to sign up for.",
    },
    {
      question: "How do I pay?",
      answer:
        "By card, on the terminal right under the screen. You see the total before you pay. The fiscal receipt appears on the screen and you can save it to your phone.",
    },
    {
      question: "What happens to my files?",
      answer:
        "Each file is checked for malware before it prints. Files are deleted a few minutes after your pages are out, and straight away if you cancel or walk off.",
    },
    {
      question: "What if nothing prints?",
      answer:
        "If the printer fails, your payment is recorded for a refund. The operator's phone number is on the kiosk screen if you need a person.",
    },
    {
      question: "Can I send my files in advance?",
      answer:
        "Yes. Send a PDF to our Telegram bot. It keeps the file for 10 minutes and gives you a code to type when you scan the kiosk.",
    },
  ],
} as const;
