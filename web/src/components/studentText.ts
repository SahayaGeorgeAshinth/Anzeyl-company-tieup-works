// Text helpers for the student pages. Titles and summaries come from content/courses.json and change often,
// so page descriptions are built to fit instead of being typed once and hoped for.

const KEEP = new Set(["Python", "Java", "React", "Excel", "Git", "Tally", "English", "India", "Indian", "Bengaluru", "Anzeyl"]);
/** Lower case for the middle of a sentence, but AI, SQL, JavaScript and proper names keep their capitals. */
export const mid = (s: string) => s.replace(/\b[A-Z][a-z]+\b/g, (w) => (KEEP.has(w) ? w : w.toLowerCase()));

/** Cuts at a word and never leaves a dangling comma. */
export function clip(s: string, max: number) {
  if (s.length <= max) return s;
  return `${s.slice(0, max - 2).replace(/\s+\S*$/, "").replace(/[\s,;:.]+$/, "")}...`;
}
/** The longest version that fits. Falls back to cutting the first one. */
export const fit = (options: string[], max: number) =>
  options.filter((o) => o.length <= max).sort((a, b) => b.length - a.length)[0] ?? clip(options[0] ?? "", max);
export const DESC_MAX = 155, TITLE_MAX = 51;

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** "a, b and c" */
export const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0] ?? "");

/** Whole rupees from a number, anything else as written. */
export const rupees = (v: string | number, zero: string) => {
  const n = typeof v === "number" ? v : /^\d+$/.test(v.trim()) ? Number(v) : null;
  return n === null ? String(v) : n === 0 ? zero : `Rs ${n.toLocaleString("en-IN")}`;
};

/** `n` items spread evenly through a list, so a short check covers the whole set and not just its start. */
export const spread = <T,>(a: T[], n: number): T[] =>
  a.length <= n ? a : Array.from({ length: n }, (_, i) => a[Math.floor((i * a.length) / n)]!);
