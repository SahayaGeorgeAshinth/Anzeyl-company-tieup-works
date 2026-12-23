import { waRates, GST_RATE } from "./waRates";

export type Category = "marketing" | "utility" | "authentication" | "service";
/** Messages a month. `service` has one entry per phone number, because each number gets its own free messages. */
export interface Usage { marketing: number; utility: number; authentication: number; service: number[]; providerFee: number }
export interface Line { key: Category; label: string; count: number; charged: number; free: number; rate: number; amount: number }
export interface Estimate { lines: Line[]; meta: number; providerFee: number; beforeTax: number; gst: number; total: number }

const LABELS: Record<Category, string> = { marketing: "Marketing", utility: "Utility", authentication: "Authentication", service: "Service" };
// Every line is rounded to the paisa before adding, so the lines on screen always add up to the total.
// 350 x 0.8631 comes out as 302.08499999999998, so the stray digits go first and an exact half still rounds up.
const paise = (n: number) => Math.round(Number((n * 100).toPrecision(14))) / 100;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

export function estimate(u: Usage): Estimate {
  const line = (key: Category, count: number, charged = count): Line => ({ key, label: LABELS[key], count, charged, free: count - charged, rate: waRates[key], amount: paise(charged * waRates[key]) });
  const lines = [
    line("marketing", u.marketing), line("utility", u.utility), line("authentication", u.authentication),
    line("service", sum(u.service), sum(u.service.map((n) => Math.max(0, n - waRates.freeServicePerNumber)))),
  ];
  const meta = paise(sum(lines.map((l) => l.amount))), providerFee = paise(u.providerFee);
  const beforeTax = paise(meta + providerFee), gst = paise(beforeTax * GST_RATE);
  return { lines, meta, providerFee, beforeTax, gst, total: paise(beforeTax + gst) };
}

/** Reads what people type or paste ("10,000", "Rs 2,500", "2,500.00", or "2." on the way to "2.5"). Empty counts as 0; null means it is not a number we can use. */
export function readNumber(v: string, decimals = false): number | null {
  const s = v.replace(/^\s*(?:rs\.?|₹)/i, "").replace(/[,\s]/g, "");
  if (!s) return 0;
  return (decimals ? /^(\d{1,8}(\.\d{0,2})?|\.\d{1,2})$/ : /^\d{1,8}(\.0*)?$/).test(s) ? Number(s) : null;
}
export const fmtCount = (n: number) => n.toLocaleString("en-IN");
export const fmtRs = (n: number) => `Rs ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function whatsappText(u: Usage, e: Estimate): string {
  const n = u.service.length;
  return [
    "Hi Anzeyl, I used the WhatsApp cost calculator. My messages a month:",
    ...e.lines.map((l) => `${l.label}: ${fmtCount(l.count)}`),
    `Phone numbers: ${n}`,
    `Meta charges: ${fmtRs(e.meta)}`,
    ...(e.providerFee ? [`Provider fee: ${fmtRs(e.providerFee)}`] : []),
    `Estimated total with GST: ${fmtRs(e.total)}`,
    "Can you check this with me? (Ref CAL)",
  ].join("\n");
}
