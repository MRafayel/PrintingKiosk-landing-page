"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { TelegramPlane } from "@/components/ui/telegram-plane";
import { Logo } from "@/components/ui/logo";
import { useContent } from "@/content/content-provider";
import { sectionIds, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { PAPER_CEILING } from "@/lib/paper-marks";
import { LanguageSwitch } from "./language-switch";

/** Scroll distance after which the bar gets its glass backing. */
const SCROLLED_AFTER_PX = 12;

type Tone = "light" | "dark";

/**
 * The theme of the page band under the middle of the header: the nearest
 * `data-theme` ancestor of whatever sits there, ignoring the header itself.
 */
function toneUnder(header: HTMLElement): Tone {
  const { top, height } = header.getBoundingClientRect();
  const stack = document.elementsFromPoint(window.innerWidth / 2, top + height / 2);
  const below = stack.find((element) => !header.contains(element));
  const themed = below?.closest<HTMLElement>("[data-theme]");
  return themed?.dataset.theme === "dark" ? "dark" : "light";
}

/**
 * A floating pill fixed near the top of the viewport. Clear at the top of
 * the page; once the page scrolls a glass layer eases in behind it. Its ink
 * follows the section it is over: white on blue and navy, navy on white.
 * Its one button opens the Telegram bot.
 */
export function SiteHeader() {
  const { header: copy, common } = useContent();
  const header = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > SCROLLED_AFTER_PX);
      setTone(toneUnder(element));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const dark = tone === "dark";
  const links = [
    { href: `#${sectionIds.how}`, label: copy.how },
    { href: `#${sectionIds.features}`, label: copy.features },
    { href: `#${sectionIds.location}`, label: copy.location },
    { href: `#${sectionIds.faq}`, label: copy.faq },
  ];

  return (
    <header
      ref={header}
      data-theme={tone}
      className="pointer-events-none fixed inset-x-0 top-header-inset z-50 px-2.5 text-fg sm:px-4"
    >
      <div
        {...PAPER_CEILING}
        className={cn(
          "pointer-events-auto relative mx-auto flex h-header-bar max-w-[calc(var(--container-page)-2*var(--spacing-gutter)+3rem)]",
          "items-center justify-between gap-2 rounded-full pr-2 pl-4 md:pl-6",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 rounded-full border backdrop-blur-xl transition-[opacity,background-color,border-color] duration-300",
            dark ? "border-white/14 bg-navy-deep/55" : "border-ink/8 bg-white/78 shadow-card",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
        {/* A flex box, not a line of text: a line would leave room under the logo for letters' tails and lift it off the bar's middle. */}
        <a href={`#${sectionIds.top}`} aria-label={common.home} className="-m-2 flex rounded-full p-2">
          <Logo tone={dark ? "white" : "blue"} className="transition-colors duration-300" />
        </a>
        <nav aria-label={copy.navLabel} className="max-lg:hidden">
          <ul className="flex items-center gap-0.5">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex h-10 items-center rounded-full px-3.5 text-[0.9375rem] font-medium text-fg/85 transition-colors duration-200 hover:bg-fg/8 hover:text-fg"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitch />
          {/* Straight to the bot, in a new tab. */}
          <ButtonLink href={site.telegramUrl} size="sm" variant={dark ? "inverse" : "primary"}>
            <TelegramPlane trigger="header" className="size-[1.3em]" />
            <span className="max-sm:hidden">{copy.action}</span>
            {/* On the narrowest phones there is room for the icon alone. */}
            <span className="max-[23.75rem]:sr-only sm:hidden">{copy.actionShort}</span>
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
