import Image from "next/image";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

interface LogoProps {
  /** "white" on blue and navy, "blue" on light surfaces. */
  tone: "white" | "blue";
  className?: string;
}

const MARKS = {
  white: "/images/logo-white.png",
  blue: "/images/logo-blue.png",
} as const;

/** The mark and the name, side by side. */
export function Logo({ tone, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-bold tracking-[-0.02em]", className)}>
      <Image src={MARKS[tone]} width={256} height={256} alt="" className="size-7" />
      <span className="text-[1.0625rem]">{site.name}</span>
    </span>
  );
}
