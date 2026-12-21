// Server-side validation. The browser validates too, but this is the copy that counts.
export type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const NAME = /^[\p{L}][\p{L}\p{M} .'-]{1,79}$/u;
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
// Strip characters that have no business in plain text fields (control chars, angle brackets).
export const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";

export const normPhone = (v: string): string | null => {
  const d = v.replace(/[\s()-]/g, "");
  const m = d.match(/^(?:\+?91)?([6-9]\d{9})$/);
  return m ? `+91${m[1]}` : null;
};
export const normEmail = (v: string): string | null => {
  const e = v.trim().toLowerCase();
  return e.length <= 254 && EMAIL.test(e) ? e : null;
};

export const AREAS = ["AI software", "Custom software", "A website or app", "Digital growth", "An internship", "A course", "Mock tests", "Something else"] as const;

export interface LeadInput { name: string; phone: string; email: string; company: string; area: string; problem: string; page: string; source: string }

export function validateLead(body: Record<string, unknown>): Result<LeadInput> {
  const errors: Record<string, string> = {};
  const name = clean(body.name, 80);
  if (!NAME.test(name)) errors.name = "Please enter your name (letters only).";
  const phone = normPhone(clean(body.phone, 20));
  if (!phone) errors.phone = "Please enter a valid 10-digit Indian mobile number.";
  const rawEmail = clean(body.email, 254);
  const email = rawEmail ? normEmail(rawEmail) : "";
  if (email === null) errors.email = "Please enter a valid email address.";
  const company = clean(body.company, 120);
  const area = clean(body.area, 40);
  if (area && !(AREAS as readonly string[]).includes(area)) errors.area = "Please pick an option from the list.";
  const problem = clean(body.problem, 300);
  const page = clean(body.page, 120).replace(/[^\w\/#?=&.-]/g, "");
  const source = clean(body.source, 120);
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, phone: phone!, email: email || "", company, area: area || "Something else", problem, page, source } };
}

export interface SignupInput { name: string; email: string; phone: string; password: string }
export function validatePassword(p: unknown): string | null {
  if (typeof p !== "string") return "Please choose a password.";
  if (p.length < 10) return "Use at least 10 characters.";
  if (p.length > 128) return "Use 128 characters or fewer.";
  if (/^(.)\1+$/.test(p) || /^(?:0123456789|1234567890|password\d*|qwertyuiop)/i.test(p)) return "That password is too easy to guess.";
  return null;
}
export function validateSignup(body: Record<string, unknown>): Result<SignupInput> {
  const errors: Record<string, string> = {};
  const name = clean(body.name, 80);
  if (!NAME.test(name)) errors.name = "Please enter your name (letters only).";
  const email = normEmail(clean(body.email, 254));
  if (!email) errors.email = "Please enter a valid email address.";
  const rawPhone = clean(body.phone, 20);
  const phone = rawPhone ? normPhone(rawPhone) : "";
  if (phone === null) errors.phone = "Please enter a valid 10-digit Indian mobile number.";
  const pe = validatePassword(body.password);
  if (pe) errors.password = pe;
  if (body.consent !== true) errors.consent = "Please agree to the terms and privacy policy.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, email: email!, phone: phone || "", password: body.password as string } };
}
