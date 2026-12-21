// Same rules as the API (api/src/validate.ts), for instant feedback. The server checks again.
export type Rule = (v: string) => true | string;
export const rules: Record<string, Rule> = {
  name: (v) => (/^[\p{L}][\p{L}\p{M} .'-]{1,79}$/u.test(v) ? true : "Please enter your name (letters only)."),
  phone: (v) => (/^(?:\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s()-]/g, "")) ? true : "Please enter a valid 10-digit Indian mobile number."),
  email: (v) => (/^[^\s@<>()[\]\\,;:"]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v) ? true : "Please enter a valid email address."),
  company: (v) => (v.length <= 120 ? true : "Please keep this under 120 characters."),
  problem: (v) => (v.length <= 300 ? true : "Please keep this under 300 characters."),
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
