import type { Metadata, Viewport } from "next";
import { NotFound } from "@/components/not-found";
import { DEFAULT_LOCALE } from "@/content/locales";
import { site } from "@/content/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: site.name,
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "light",
};

/**
 * The page for an address that matches nothing. It stands on its own,
 * outside the app's layout, so it brings the fonts and the styles itself.
 * One file serves every address, so the page works out its language from
 * the address once it is in the browser (see <NotFound>).
 */
export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} data-theme="light" className={fontVariables}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <NotFound />
      </body>
    </html>
  );
}
