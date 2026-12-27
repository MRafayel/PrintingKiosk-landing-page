"use client";

import { useId, useState } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

interface FaqItemProps {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

/** One question that opens to show its answer. The answer stays in the page for search engines. */
export function FaqItem({ question, answer, defaultOpen = false }: FaqItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="border-b border-hairline">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-lg font-semibold tracking-[-0.02em] sm:py-6 sm:text-xl"
        >
          {question}
          <span
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full text-base transition-[background-color,color,rotate] duration-300 ease-out-expo",
              open
                ? "rotate-45 bg-blue text-white"
                : "bg-accent-soft text-accent-ink group-hover:bg-blue group-hover:text-white",
            )}
          >
            <PlusIcon />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="max-w-[40rem] pb-6 text-[1.0625rem] leading-relaxed text-muted">{answer}</p>
        </div>
      </div>
    </div>
  );
}
