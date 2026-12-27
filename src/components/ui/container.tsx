import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Centres its children on the page grid: page width, with the side gutter. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-page px-gutter", className)} {...props} />;
}
