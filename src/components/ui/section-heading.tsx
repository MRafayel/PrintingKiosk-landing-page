import { cn } from "@/lib/cn";
import { Eyebrow } from "./eyebrow";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Id for the <h2>, so the section can point `aria-labelledby` at it. */
  titleId: string;
  lead?: string;
  align?: "start" | "center";
  className?: string;
}

/** Eyebrow, title and an optional lead: the opening of every section. */
export function SectionHeading({ eyebrow, title, titleId, lead, align = "start", className }: SectionHeadingProps) {
  return (
    <Reveal
      className={cn("flex max-w-[44rem] flex-col", align === "center" && "mx-auto items-center text-center", className)}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={titleId} className="mt-4 text-title">
        {title}
      </h2>
      {lead ? <p className="mt-5 text-lead text-muted">{lead}</p> : null}
    </Reveal>
  );
}
