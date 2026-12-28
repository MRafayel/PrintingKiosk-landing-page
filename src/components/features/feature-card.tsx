import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type FeatureCardProps = ComponentProps<"article"> & {
  title: string;
  /** One sentence under the title; a card whose picture says it all has none. */
  body?: string;
  /** The card's small live picture. */
  children: ReactNode;
};

/**
 * One cell of the feature grid: a small live picture, then a title and,
 * usually, one sentence. The card is always light, whatever the band it sits on.
 */
export function FeatureCard({ title, body, children, className, ...props }: FeatureCardProps) {
  return (
    <article
      data-theme="light"
      className={cn(
        "group/card flex flex-col overflow-hidden rounded-3xl border border-hairline bg-card text-fg shadow-card",
        "transition-[box-shadow,translate] duration-300 ease-out-expo hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
      {...props}
    >
      <div className="relative flex min-h-48 flex-1 items-center justify-center overflow-hidden bg-tint p-6">
        {children}
      </div>
      <div className="border-t border-hairline p-6 sm:p-7">
        <h3 className="text-[1.0625rem] font-semibold tracking-[-0.025em] sm:text-xl">{title}</h3>
        {body ? <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{body}</p> : null}
      </div>
    </article>
  );
}
