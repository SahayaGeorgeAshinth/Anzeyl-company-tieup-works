// The project brief builder: six questions, then a one-page brief. Everything here runs in the visitor's browser.
export interface Brief { problem: string; who: string; often: string; tools: string; success: string; deadline: string; budget: string }
export const EMPTY: Brief = { problem: "", who: "", often: "", tools: "", success: "", deadline: "", budget: "" };

// Longest answers plus labels stay under the enquiry form's 2,000 characters, so a brief is never cut when sent.
export const LIMITS = { problem: 600, who: 200, tools: 300, success: 400 } as const;
export const OFTEN = ["Many times a day", "Every day", "Every week", "Every month", "Now and then"];
export const DEADLINES = ["As soon as possible", "In 1 to 3 months", "Later than 3 months", "Just exploring"];
export const BUDGETS = ["Under Rs 50,000", "Rs 50,000 to 2 lakh", "Rs 2 to 5 lakh", "Above Rs 5 lakh", "Not sure yet"];
export const MESSAGE_MAX = 2000;

export const STEPS: { key: string; q: string; help: string }[] = [
  { key: "problem", q: "What is the problem?", help: "Write it the way you would tell a friend. Say what goes wrong and what it costs you." },
  { key: "today", q: "Who does this today, and how often?", help: "This shows how much time the work takes now." },
  { key: "tools", q: "What do you use for it now?", help: "Name everything, even paper and WhatsApp groups. New software usually has to connect to some of these." },
  { key: "success", q: "What does \"working\" look like?", help: "Describe something you could check on the day it goes live." },
  { key: "deadline", q: "When do you need it?", help: "Pick the closest one. A real date, such as a season or an audit, is worth telling vendors about." },
  { key: "budget", q: "What budget do you have in mind?", help: "Optional. A range helps vendors suggest a version that fits. You can leave this out of the brief." },
];

const ROWS: [keyof Brief, string][] = [
  ["problem", "The problem"], ["who", "Who does it today"], ["often", "How often"], ["tools", "Tools used now"],
  ["success", "It works when"], ["deadline", "Needed"], ["budget", "Budget"],
];
/** Answered questions, in order. */
export const briefRows = (b: Brief): [string, string][] => ROWS.map(([k, l]): [string, string] => [l, b[k].trim()]).filter(([, v]) => v);
/** What the owner still has to decide. Budget is optional, so it is not chased. */
export const openRows = (b: Brief) => ROWS.filter(([k]) => k !== "budget" && !b[k].trim()).map(([, l]) => l);

export function briefText(b: Brief): string {
  const open = openRows(b);
  return ["SOFTWARE BRIEF", "", ...briefRows(b).flatMap(([l, v]) => [`${l}:`, v, ""]), ...(open.length ? [`Still to decide: ${open.join(", ")}`] : [])].join("\n").trim();
}
/** One labelled line per answer. It still reads well if the server joins the lines. */
export const leadMessage = (b: Brief) => briefRows(b).map(([l, v]) => `${l}: ${v.replace(/\s+/g, " ")}`).join("\n").slice(0, MESSAGE_MAX);

/** Reads saved progress, ignoring anything that is not in the expected shape. */
export function readSaved(raw: string | null): { step: number; b: Brief } | null {
  try {
    const v = JSON.parse(raw ?? "") as { step?: unknown; b?: Record<string, unknown> };
    const b = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, typeof v.b?.[k] === "string" ? (v.b[k] as string).slice(0, 600) : ""])) as unknown as Brief;
    const step = Number.isInteger(v.step) ? Math.min(Math.max(v.step as number, 0), STEPS.length) : 0;
    return { step: b.problem.trim() ? step : 0, b };
  } catch { return null; }
}

export const VENDOR_QUESTIONS = [
  "What would you leave out of the first version, and why?",
  "Is there a ready-made tool that already does this? What would it miss?",
  "Is the price fixed, or can it change? What makes it change?",
  "What will we pay every month and every year after launch?",
  "Who owns the source code, the data and the accounts when we have paid?",
  "Who will do the work, and who do we call when something breaks?",
  "How will we test it before paying the final amount?",
  "How long do you fix faults for free after launch?",
  "Where is our data stored, and who can see it?",
  "If we stop working together, what do you hand over and in what form?",
];
