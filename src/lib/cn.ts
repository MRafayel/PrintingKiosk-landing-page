type ClassValue = string | false | null | undefined;

/** Joins the truthy class names into one `className` string. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
