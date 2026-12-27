"use client";

import type { ComponentProps } from "react";
import { usePrintLoop } from "./print-loop";

/** The hero's block of copy. Flying pages turn faint behind it, so it always reads. */
export function GuardedCopy(props: ComponentProps<"div">) {
  const { copyBlock } = usePrintLoop();
  return <div ref={copyBlock} {...props} />;
}
