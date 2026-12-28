"use client";

import type { MapLink } from "@/content/site";
import { useMediaQuery } from "@/lib/use-media-query";

/** Whether the visitor is on a phone or a tablet: a device worked by touch. False until the page is live. */
export function useTouchDevice(): boolean {
  return useMediaQuery("(pointer: coarse)");
}

/**
 * Where a maps link leads and how it opens: in a new tab, except on a
 * touch device for a link that is meant to open an app there (see
 * `MapLink.opensAppOnPhones`). Spread the result into the `<a>`.
 */
export function mapLinkProps(link: MapLink, touchDevice: boolean): { href: string; target?: string; rel?: string } {
  if (touchDevice && link.opensAppOnPhones) return { href: link.href };
  return { href: link.href, target: "_blank", rel: "noopener noreferrer" };
}
