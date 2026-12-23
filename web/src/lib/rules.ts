// Same rules as the API (api/src/validate.ts), for instant feedback. The server checks again.
export type Rule = (v: string) => true | string;

// Phone keyboards in Indian languages can type their own digits. Every digit block runs 0 to 9 without gaps.
const asciiDigits = (v: string) => v.replace(/\p{Nd}/gu, (c) => {
  const cp = c.codePointAt(0)!;
  let zero = cp;
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero--;
  return String((cp - zero) % 10);
});
/** Indian mobile, Indian landline (with its area code) or a foreign number, in +country form. Null if it is none of these. */
export function normPhone(v: string): string | null {
  if (/\p{L}/u.test(v)) return null;
  // A full-width plus (＋) comes from some phone keyboards. The server reads it as + too.
  const s = asciiDigits(v).replace(/\uff0b/g, "+").replace(/[^\d+]/g, "");
  const n = (s.startsWith("+") ? "+" : "") + s.replace(/\+/g, "");
  const local = n.match(/^(?:(?:\+|00|0)?91)?0?([6-9]\d{9})$/) ?? n.match(/^(?:(?:\+|00)910?|0)([1-5]\d{9})$/);
  if (local) return `+91${local[1]}`;
  const abroad = n.match(/^(?:\+|00)((?!91)[1-9]\d{7,14})$/);
  return abroad ? `+${abroad[1]}` : null;
}
const EMAIL = /^(?!\.)(?!.*\.[.@])[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+(?:[A-Za-z]{2,63}|xn--[A-Za-z0-9-]{1,59})$/;
export const PHONE_MAX = 32, PROBLEM_MAX = 2000, TOPIC_MAX = 80;

export const rules: Record<string, Rule> = {
  name: (v) => (/\p{L}/u.test(v) && v.length <= 80 && !/[<>]/.test(v) ? true : "Please enter your name."),
  phone: (v) => (v.length <= PHONE_MAX && normPhone(v) ? true : "Please enter a valid phone number, for example 98765 43210."),
  email: (v) => (v.length <= 254 && EMAIL.test(v) ? true : "Please enter a valid email address."),
  company: (v) => (v.length <= 120 ? true : "Please keep this under 120 characters."),
  problem: (v) => (v.length <= PROBLEM_MAX ? true : "Please keep this under 2,000 characters."),
  password: (v) => (v.length < 10 ? "Use at least 10 characters." : v.length > 128 ? "Use 128 characters or fewer." : true),
};
export function checkField(el: HTMLInputElement | HTMLSelectElement): string | null {
  const rule = rules[el.name];
  const v = el.value.trim();
  if (!v) return el.required ? (el.name === "password" ? "Please choose a password." : "Please fill this in.") : null;
  if (!rule) return null;
  const r = rule(el.name === "password" ? el.value : v);
  return r === true ? null : r;
}

/** Whole percent, 0 when there is nothing to divide by, and never above 100. */
export const percent = (part: number, whole: number) => (whole > 0 && Number.isFinite(part) ? Math.min(100, Math.max(0, Math.round((part / whole) * 100))) : 0);

export const LEAD_FIELDS = ["area", "name", "phone", "email", "company", "problem"] as const;
export type LeadField = (typeof LEAD_FIELDS)[number];
export type LeadValues = Record<LeadField, string>;
/** Enquiry form check. Students need a phone; a business can leave a phone or an email.
 *  A mistyped email never blocks an enquiry that has a good phone number: it comes back as a hint instead. */
export function checkLead(v: LeadValues, student: boolean): { errors: Partial<LeadValues>; hint: string } {
  const errors: Partial<LeadValues> = {};
  const say = (k: LeadField) => { const r = rules[k]!(v[k]); if (r !== true) errors[k] = r; };
  let hint = "";
  if (!v.area) errors.area = "Pick one so the right person replies.";
  if (!v.name) errors.name = "Please enter your name."; else say("name");
  if (v.phone) say("phone");
  else if (student) errors.phone = "Please enter a phone number we can reply on.";
  else if (!v.email) errors.phone = "Please enter a phone number or an email address.";
  if (v.email) {
    say("email");
    if (errors.email && v.phone && !errors.phone) { hint = "This email looks mistyped. You can fix it, or send as it is and we will use your phone number."; delete errors.email; }
  }
  say("company"); say("problem");
  return { errors, hint };
}
