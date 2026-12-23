import { fmtCount } from "./waCost";

/** What a job done by hand costs, from the visitor's own four numbers. No saving is worked out or implied. */
export interface Typing { perDay: number; minutes: number; days: number; rate: number }
export interface TypingCost { hoursMonth: number; hoursYear: number; costMonth: number; costYear: number }
export const DAYS_MAX = 31, MINUTES_MAX = 600;

/** Null until every number is above zero and possible, so the page never shows a made-up result. */
export function typingCost(t: Typing): TypingCost | null {
  if (!Object.values(t).every((n) => Number.isFinite(n) && n > 0) || t.days > DAYS_MAX || t.minutes > MINUTES_MAX) return null;
  const hoursMonth = (t.perDay * t.minutes * t.days) / 60, costMonth = hoursMonth * t.rate;
  return { hoursMonth, hoursYear: hoursMonth * 12, costMonth, costYear: costMonth * 12 };
}
export const fmtHours = (n: number) => `${n.toLocaleString("en-IN", { maximumFractionDigits: 1 })} hours`;
/** Whole rupees: the inputs are estimates, so paise would only look exact. */
export const fmtRupees = (n: number) => `Rs ${fmtCount(Math.round(n))}`;
/** The hourly rate as it was typed, so the sum shown beside it adds up. */
export const fmtRate = (n: number) => `Rs ${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const typingText = (t: Typing, c: TypingCost) =>
  `Our team handles about ${fmtCount(t.perDay)} documents or tasks a day by hand, ${t.minutes.toLocaleString("en-IN")} minutes each, ${fmtCount(t.days)} working days a month. At ${fmtRate(t.rate)} an hour that is about ${fmtHours(c.hoursMonth)} and ${fmtRupees(c.costMonth)} a month.`;
