import { Inter, Noto_Sans_Armenian } from "next/font/google";

/** Variable Inter with its optical-size axis, so large headings get the display cut. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  axes: ["opsz"],
  display: "swap",
});

/** Inter has no Armenian letters; these stand in for them, in every weight. */
const armenian = Noto_Sans_Armenian({
  variable: "--font-armenian",
  subsets: ["armenian"],
  display: "swap",
});

/** The class names that make both fonts available: put them on <html>. */
export const fontVariables = `${inter.variable} ${armenian.variable}`;
