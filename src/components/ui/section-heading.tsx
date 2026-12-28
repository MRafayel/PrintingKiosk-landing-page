import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  title: string;
  /** Id for the <h2>, so the section can point `aria-labelledby` at it. */
  titleId: string;
  lead?: string;
  align?: "start" | "center";
  className?: string;
}

/** A title and an optional lead: the opening of every section. */
export function SectionHeading({ title, titleId, lead, align = "start", className }: SectionHeadingProps) {
  return (
    <Reveal
      className={cn("flex max-w-[44rem] flex-col", align === "center" && "mx-auto items-center text-center", className)}
    >
      <h2 id={titleId} className="text-title">
        {title}
      </h2>
      {lead ? <p className="mt-5 text-lead text-muted">{lead}</p> : null}
    </Reveal>
  );
}
