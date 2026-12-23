// Server-side validation. The browser validates too, but this is the copy that counts.
// web/src/lib/rules.ts mirrors the exported patterns and messages below. Change both together.
export type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

// Trimming to a length can cut an emoji in half, which is not valid text.
const cut = (v: string, max: number) => v.trim().slice(0, max).replace(/[\ud800-\udbff]$/, "").trim();
// Strip characters that have no business in plain text (control chars, angle brackets, invisible direction marks).
// The joiners U+200C and U+200D stay: Kannada, Malayalam and Hindi names need them.
const JUNK = /[\u0000-\u0009\u000b-\u001f\u007f<>\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
/** One line of plain text. */
export const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? cut(v.replace(/[\t\n\r]/g, " ").replace(JUNK, "").replace(/\s+/g, " "), max) : "";
/** Plain text that keeps its line breaks (messages and notes). */
export const cleanText = (v: unknown, max: number): string =>
  typeof v === "string" ? cut(v.replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(JUNK, "").replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n"), max) : "";

// ---- Phone ----
export const PHONE_MAX = 32;
export const IN_MOBILE = /^(?:(?:\+|00|0)?91)?0?([6-9]\d{9})$/;
export const IN_LANDLINE = /^(?:(?:\+|00)910?|0)([1-5]\d{9})$/;
export const FOREIGN = /^(?:\+|00)((?!91)[1-9]\d{7,14})$/;
// Phone keyboards in Indian languages type their own digits (Tamil, Kannada, Devanagari, Arabic, full width and more).
// Every digit block in Unicode runs 0 to 9 without gaps, so walking back to the block's zero gives the value. The
// browser uses the same rule, so a number the form accepts is never refused here.
export const asciiDigits = (v: string) => v.replace(/\p{Nd}/gu, (c) => {
  const cp = c.codePointAt(0)!;
  let zero = cp;
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
  return String((cp - zero) % 10);
});
/** Returns the number in + form, or null. A Bengaluru landline looks like a mobile, so never assume WhatsApp. */
export const normPhone = (v: string): string | null => {
  if (/\p{L}/u.test(v)) return null;
  const kept = asciiDigits(v).replace(/\uff0b/g, "+").replace(/[^\d+]/g, "");
  const d = (kept.startsWith("+") ? "+" : "") + kept.replace(/\+/g, "");
  const local = d.match(IN_MOBILE) ?? d.match(IN_LANDLINE);
  if (local) return `+91${local[1]}`;
  const abroad = d.match(FOREIGN);
  return abroad ? `+${abroad[1]}` : null;
};

// ---- Name and email ----
export const NAME_MAX = 80;
export const HAS_LETTER = /\p{L}/u;
export const okName = (v: string) => v.length >= 1 && v.length <= NAME_MAX && HAS_LETTER.test(v);
// No dot first, last or twice in a row before the @: mail servers refuse those, and "name.@gmail.com" is a common slip.
export const EMAIL = /^(?!\.)(?!.*\.[.@])[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+(?:[A-Za-z]{2,63}|xn--[A-Za-z0-9-]{1,59})$/;
export const normEmail = (v: string): string | null => {
  const e = v.trim().toLowerCase();
  return e.length <= 254 && EMAIL.test(e) ? e : null;
};
export const MSG = {
  name: "Please enter your name.",
  phone: "Please enter a valid phone number, for example 98765 43210.",
  phoneOrEmail: "Please enter a phone number or an email address.",
  email: "Please enter a valid email address.",
  area: "Please pick an option from the list.",
} as const;

// ---- Leads ----
export const STUDENT_AREAS = ["An internship", "A course", "Mock tests"] as const;
export const AREAS = ["AI software", "Custom software", "A website or app", "Digital growth", ...STUDENT_AREAS, "Something else"] as const;
export const isStudent = (area: string) => (STUDENT_AREAS as readonly string[]).includes(area);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const validId = (v: unknown): string | null => typeof v === "string" && UUID.test(v.toLowerCase()) ? v.toLowerCase() : null;

// The exact words beside the tick box, by version, so a stored consent can be matched to what the person read.
// When the wording on the form changes, add a new version here and keep the old ones.
export const CONSENT_WORDING = { v1: "Also tell me about new internships, courses or guides on WhatsApp or email. You can stop any time." } as const;
export const CONSENT_VERSION = "v1" satisfies keyof typeof CONSENT_WORDING;

export interface LeadInput { name: string; phone: string; email: string; company: string; area: string; topic: string; problem: string; page: string; source: string; consentUpdates: boolean }

export function validateLead(body: Record<string, unknown>): Result<LeadInput> {
  const errors: Record<string, string> = {};
  const name = clean(body.name, NAME_MAX);
  if (!okName(name)) errors.name = MSG.name;
  const area = clean(body.area, 40);
  if (area && !(AREAS as readonly string[]).includes(area)) errors.area = MSG.area;
  const rawPhone = clean(body.phone, PHONE_MAX), rawEmail = clean(body.email, 254);
  const phone = rawPhone ? normPhone(rawPhone) : "";
  const email = rawEmail ? normEmail(rawEmail) : "";
  if (phone === null || (!phone && isStudent(area))) errors.phone = MSG.phone;
  else if (!phone && email === null) errors.email = MSG.email;
  else if (!phone && !email) errors.phone = MSG.phoneOrEmail;
  if (Object.keys(errors).length) return { ok: false, errors };
  let problem = cleanText(body.problem, 2000);
  // A mistyped optional email must not lose the enquiry: keep what they typed where the team will read it.
  if (email === null) problem = `${problem}${problem ? "\n" : ""}(Email as typed, please check: ${rawEmail})`;
  return { ok: true, value: {
    name, phone: phone!, email: email || "", company: clean(body.company, 120), area: area || "Something else", topic: clean(body.topic, 80), problem,
    page: clean(body.page, 120).replace(/[^\w\/#?=&.-]/g, ""), source: clean(body.source, 120), consentUpdates: body.consentUpdates === true,
  } };
}

// Optional questions after the enquiry is saved.
export const DETAIL_OPTIONS = {
  year: ["1st year", "2nd year", "3rd year", "Final year", "Graduated"],
  startMonth: ["This month", "Next month", "In 2 to 3 months", "Not sure"],
  budget: ["Under Rs 50,000", "Rs 50,000 to 2 lakh", "Rs 2 to 5 lakh", "Above Rs 5 lakh", "Not sure yet"],
  timeline: ["As soon as possible", "In 1 to 3 months", "Just exploring"],
  callTime: ["Morning", "Afternoon", "Evening", "WhatsApp is better"],
} as const;
export type DetailKey = keyof typeof DETAIL_OPTIONS | "city" | "college";
export type LeadDetails = Partial<Record<DetailKey, string>>;

export function validateDetails(body: Record<string, unknown>): Result<LeadDetails> {
  const errors: Record<string, string> = {}, value: LeadDetails = {};
  const given = (k: string) => Object.hasOwn(body, k) && body[k] !== "" && body[k] !== null;
  for (const [k, options] of Object.entries(DETAIL_OPTIONS) as [DetailKey, readonly string[]][]) {
    if (!given(k)) continue;
    if (options.includes(body[k] as string)) value[k] = body[k] as string; else errors[k] = MSG.area;
  }
  for (const k of ["city", "college"] as const) {
    if (!given(k)) continue;
    const v = clean(body[k], 80);
    if (HAS_LETTER.test(v)) value[k] = v; else errors[k] = "Please check this answer.";
  }
  if (!Object.keys(errors).length && !Object.keys(value).length) errors.form = "Please answer at least one question.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export interface LeadPatch { status?: LeadStatus; owner?: string; notes?: string; nextFollowUp?: string }

const realDate = (v: string) => { const d = /^20\d\d-\d\d-\d\d$/.test(v) ? new Date(`${v}T00:00:00Z`) : null; return !!d && !Number.isNaN(+d) && d.toISOString().startsWith(v); };
export function validateLeadPatch(body: Record<string, unknown>): Result<LeadPatch> {
  const errors: Record<string, string> = {}, value: LeadPatch = {};
  if (body.status !== undefined) { if (LEAD_STATUSES.includes(body.status as LeadStatus)) value.status = body.status as LeadStatus; else errors.status = "Unknown status."; }
  // Too long is an error, not a silent cut: these are the team's own words.
  if (body.owner !== undefined) { if (typeof body.owner === "string" && body.owner.length <= 60) value.owner = clean(body.owner, 60); else errors.owner = "Use 60 characters or fewer."; }
  if (body.notes !== undefined) { if (typeof body.notes === "string" && body.notes.length <= 1000) value.notes = cleanText(body.notes, 1000); else errors.notes = "Use 1,000 characters or fewer."; }
  if (body.nextFollowUp !== undefined) { if (body.nextFollowUp === "" || (typeof body.nextFollowUp === "string" && realDate(body.nextFollowUp))) value.nextFollowUp = body.nextFollowUp; else errors.nextFollowUp = "Use a date like 2027-01-31."; }
  if (!Object.keys(errors).length && !Object.keys(value).length) errors.form = "Nothing to change.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

// ---- Counting ----
// Counter keys come from public input, so every part is limited to a short fixed list or pattern.
export const EVENT_TYPES = ["call", "whatsapp", "form_start", "form_sent", "tool_used"] as const;
const PAGE = /^\/(?:(?:services|internships|courses|guides|business-guides|practice|mock-tests|study-materials|tools|work)\/(?:[a-z0-9-]{1,80}\/){0,2}|(?:about|contact|students|pricing|how-we-make-guides|privacy|terms|login|signup|dashboard|forgot-password|reset-password)\/)?$/;
const SOURCES: [string, RegExp][] = [
  ["ai assistant", /chatgpt|openai|perplexity|gemini|claude|copilot/], ["google ads", /google.*\b(?:cpc|ppc|paid|ads)\b/], ["google", /google/],
  ["other search", /\bbing\b|duckduckgo|yahoo|ecosia|\bbrave\b/], ["justdial", /justdial/], ["indiamart", /indiamart/], ["sulekha", /sulekha/], ["internshala", /internshala/],
  ["facebook", /facebook|\bfb\b/], ["instagram", /instagram|\big\b/], ["linkedin", /linkedin|\blnkd\b/], ["youtube", /youtube|youtu\.be/], ["whatsapp", /whatsapp|wa\.me/], ["email", /\bemail\b|newsletter/],
];
/** Groups a free-text source ("google / cpc / brand", "l.facebook.com") under one of a few names. */
export const sourceGroup = (v: unknown): string => {
  const s = clean(v, 120).toLowerCase();
  return !s || s === "direct" ? "direct" : SOURCES.find(([, r]) => r.test(s))?.[0] ?? "other";
};
export interface EventInput { type: string; page: string; source: string }
export function validateEvent(body: Record<string, unknown>): Result<EventInput> {
  const errors: Record<string, string> = {};
  const type = EVENT_TYPES.find((t) => t === body.type);
  if (!type) errors.type = "Unknown type.";
  const path = typeof body.page === "string" && body.page.length <= 300 ? body.page.replace(/[?#].*$/s, "").replace(/([^/])$/, "$1/") : "";
  if (!PAGE.test(path)) errors.page = "Unknown page.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { type: type!, page: path, source: sourceGroup(body.source) } };
}

export interface SignupInput { name: string; email: string; phone: string; password: string }
export function validatePassword(p: unknown): string | null {
  if (typeof p !== "string") return "Please choose a password.";
  if (p.length < 10) return "Use at least 10 characters.";
  if (p.length > 128) return "Use 128 characters or fewer.";
  // Whole easy passwords only: "password1234" is refused, "password managers are great" is a fine sentence.
  if (/^(.)\1+$/.test(p) || /^(?:0?123456789\d*|1234567890\d*|password[\d\W_]*|qwertyuiop[\d\W_]*)$/i.test(p)) return "That password is too easy to guess.";
  return null;
}
export function validateSignup(body: Record<string, unknown>): Result<SignupInput> {
  const errors: Record<string, string> = {};
  const name = clean(body.name, NAME_MAX);
  if (!okName(name)) errors.name = MSG.name;
  const email = normEmail(clean(body.email, 254));
  if (!email) errors.email = MSG.email;
  const rawPhone = clean(body.phone, PHONE_MAX);
  const phone = rawPhone ? normPhone(rawPhone) : "";
  if (phone === null) errors.phone = MSG.phone;
  const pe = validatePassword(body.password);
  if (pe) errors.password = pe;
  if (body.consent !== true) errors.consent = "Please agree to the terms and privacy policy.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, email: email!, phone: phone || "", password: body.password as string } };
}
