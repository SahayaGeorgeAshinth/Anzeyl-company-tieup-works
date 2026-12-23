import type { MockQuestion } from "@/lib/content";

// A mock test attempt kept in this tab (sessionStorage), so a reload, a link or a trip to the sign-up page doesn't lose it.
export type Review = { id: string; chosen: number | null; answer: number; correct: boolean; explain: string };
export type Result = { score: number; total: number; review: Review[]; saved: boolean };
export type Attempt = { started: number; answers: Record<string, number>; seconds?: number; result?: Result };

const key = (slug: string) => `anz_mock_${slug}`;
export const saveAttempt = (slug: string, a: Attempt) => { try { sessionStorage.setItem(key(slug), JSON.stringify(a)); } catch {} };
export const clearAttempt = (slug: string) => { try { sessionStorage.removeItem(key(slug)); } catch {} };
export function loadAttempt(slug: string, questions: MockQuestion[]): Attempt | null {
  try { return parseAttempt(sessionStorage.getItem(key(slug)), questions); } catch { return null; }
}

/** Reads a stored attempt. Answers to questions that have since changed are dropped; anything malformed is ignored. */
export function parseAttempt(raw: string | null, questions: MockQuestion[], now = Date.now()): Attempt | null {
  if (!raw) return null;
  let a: Partial<Attempt> | null;
  try { a = JSON.parse(raw) as Partial<Attempt> | null; } catch { return null; }
  if (!a || typeof a !== "object" || typeof a.started !== "number" || !(a.started > 0) || a.started > now + 60_000) return null;
  const answers: Record<string, number> = {};
  for (const q of questions) { const v = a.answers?.[q.id]; if (Number.isInteger(v) && v! >= 0 && v! < q.options.length) answers[q.id] = v!; }
  const r = a.result;
  const known = r && Array.isArray(r.review) && questions.every((q) => r.review.some((x) => x.id === q.id));
  return { started: a.started, answers, ...(typeof a.seconds === "number" ? { seconds: a.seconds } : {}), ...(known ? { result: r } : {}) };
}

/** A signed-in student whose result came back unsaved gets a retry, not an offer to create an account. */
export const saveState = (r: Result, signedIn: boolean): "" | "failed" => (signedIn && !r.saved ? "failed" : "");

export const secondsLeft = (started: number, minutes: number, now = Date.now()) =>
  Math.min(minutes * 60, Math.max(0, minutes * 60 - Math.floor((now - started) / 1000)));

/** What a screen reader hears. It only changes at 5 minutes, 1 minute and 10 seconds, so nobody is read a countdown. */
export const timeNote = (left: number, minutes: number) =>
  left <= 0 ? "Time is up." : left <= 10 ? "10 seconds left." : left <= 60 ? "1 minute left." : left <= 300 && minutes > 5 ? "5 minutes left." : "";
