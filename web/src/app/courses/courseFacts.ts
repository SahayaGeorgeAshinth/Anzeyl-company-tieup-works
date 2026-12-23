import { fact, type FactKey } from "@/lib/facts";
import { rupees } from "@/components/studentText";

/** A fact given once for every course, or as { "course-slug": value }. Null when Anzeyl has not told us. */
export function forCourse(k: FactKey, slug: string, get: <T>(k: FactKey) => T | null = fact): string | number | null {
  const v = get<string | number | boolean | Record<string, string | number>>(k);
  if (v === null || typeof v === "boolean") return null;
  return typeof v === "object" ? v[slug] ?? null : v;
}
export const courseFee = (slug: string) => { const v = forCourse("courseFees", slug); return v === null ? null : rupees(v, "Free"); };
