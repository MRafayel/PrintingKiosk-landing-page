import type { Plural } from "@/content/schema";

/** Picks the wording for `count` and puts the number in its `{count}` placeholder. */
export function plural(count: number, [one, many]: Plural): string {
  return (count === 1 ? one : many).replace("{count}", String(count));
}
