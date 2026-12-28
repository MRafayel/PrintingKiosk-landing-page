"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";
import { useContent } from "@/content/content-provider";

/** How long the confirmation stays before the button goes back to rest. */
const CONFIRM_MS = 1800;

/** The address as a button: press it and it is on the clipboard, with a short confirmation. */
export function CopyAddress() {
  const copy = useContent().location;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(copy.address);
      setCopied(true);
    } catch {
      // No clipboard access (an old browser, a refused permission): the address is still there to read.
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      title={copy.copyAddress}
      className="flex h-9 cursor-pointer items-center gap-2 rounded-lg text-left text-[0.9375rem] font-medium whitespace-nowrap text-fg transition-colors duration-200 hover:text-accent-ink"
    >
      <span>{copy.address}</span>
      <span aria-hidden="true" className="text-base text-accent-ink">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? copy.copied : copy.copyAddress}
      </span>
    </button>
  );
}
