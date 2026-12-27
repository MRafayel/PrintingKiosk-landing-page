"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { TelegramIcon } from "@/components/ui/icons";
import { headerAction, navLinks, sectionIds, site } from "@/content/site";
import { cn } from "@/lib/cn";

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
 */
export function SiteHeader() {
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

  return (
    <header
      ref={header}
      data-theme={tone}
      className="pointer-events-none fixed inset-x-0 top-header-inset z-50 px-2.5 text-fg sm:px-4"
    >
      <div
        className={cn(
          "pointer-events-auto relative mx-auto flex h-header-bar max-w-[calc(var(--container-page)-2*var(--spacing-gutter)+3rem)]",
          "items-center justify-between gap-3 rounded-full pr-2 pl-4 md:pl-6",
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
        <a href={`#${sectionIds.top}`} aria-label={`${site.name} home`} className="-m-2 rounded-full p-2">
          <Logo tone={dark ? "white" : "blue"} className="transition-colors duration-300" />
        </a>
        <nav aria-label="Sections">
          <ul className="flex items-center gap-0.5">
            {navLinks.map((link) => (
              <li key={link.href} className="max-md:hidden">
                <a
                  href={link.href}
                  className="inline-flex h-10 items-center rounded-full px-3.5 text-[0.9375rem] font-medium text-fg/85 transition-colors duration-200 hover:bg-fg/8 hover:text-fg"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="ml-1.5">
              <ButtonLink href={headerAction.href} size="sm" variant={dark ? "inverse" : "primary"}>
                <TelegramIcon className="text-[1.1em]" />
                {headerAction.label}
              </ButtonLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
