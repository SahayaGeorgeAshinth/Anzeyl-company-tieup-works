import type { QA } from "@/components/Faq";

// Text fields take [links](/path/) and **bold** (see components/Rich.tsx), except `answer` and `faq`, which are plain.
export type Step = [who: string, what: string];
export type Section = {
  h: string; sub?: string; label?: string; after?: string;
  steps?: Step[]; list?: string[]; ordered?: string[]; pairs?: [string, string][];
  table?: { caption: string; head: string[]; rows: string[][] };
  cases?: { title: string; rows: [string, string][] }[];
  copy?: { label: string; text: string };
  tool?: "typing-cost";
};
export interface ServiceContent {
  answer: string;
  demo?: "shop" | "clinic";
  flow: Section;
  /** Page-specific depth, shown between the example and what a build includes. */
  detail: Section[];
  includes: [string, string][];
  needs: string[];
  costs: { moves: [string, string][]; once: string[]; ongoing: [string, string][]; every?: string; notes?: string[] };
  /** When a visitor should not hire us, and what to do instead. */
  notFor: [string, string][];
  faq: QA[];
  contact: string;
  related: [label: string, href: string, why: string][];
}
/** The day every outside price and rule on these pages was last read at its source. Change it only after reading them again. */
export const CHECKED = "22 Dec 2026";
