import { fact, type FactKey } from "@/lib/facts";
import type { Role } from "@/lib/internships";
import { rupees } from "@/components/studentText";
import { site } from "@/site";

type Get = <T>(k: FactKey) => T | null;
const read: Get = (k) => fact(k);

/** The terms students ask about first. A term Anzeyl has not told us is left out, with no softer wording in its place. */
export function internshipRows(get: Get = read): [string, string][] {
  const rows: [string, string | null][] = [];
  const add = (label: string, k: FactKey, show: (v: string | number | boolean) => string | null = String) => {
    const v = get<string | number | boolean>(k);
    rows.push([label, v === null ? null : show(v)]);
  };
  const yes = (text: string) => (v: string | number | boolean) => (v === true ? text : v === false ? null : String(v));
  add("Fee to join", "internshipFee", (v) => (typeof v === "boolean" ? null : rupees(v, "No fee")));
  add("Stipend", "internshipStipend", (v) => (typeof v === "boolean" ? null : rupees(v, "Unpaid")));
  add("Length", "internshipDuration");
  add("Hours a week", "internshipHours");
  add("Office or online", "internshipMode");
  add("Places", "internshipPlaces");
  add("What you work on", "internshipOnClientProjects", yes("Client projects or our own products"));
  add("Code review", "internshipMentorReviews", (v) => (typeof v === "string" ? `A mentor reviews your code, ${v}` : null));
  add("Certificate", "internshipCertificate", yes("Yes, when you finish"));
  add("Reference", "internshipReference", yes("Yes, when you finish"));
  add("Buying a course first", "internshipNeedsCourse", (v) => (v === false ? "Not needed. Courses are separate." : v === true ? "Needed" : String(v)));
  add("When we reply", "replyPromise", (v) => { const s = String(v); return s.charAt(0).toUpperCase() + s.slice(1); });
  return rows.filter((r): r is [string, string] => r[1] !== null);
}

/** A role that cannot be shown honestly stops the build instead of going live. */
export function checkRole(r: Role): Role {
  const bad = (m: string): never => { throw new Error(`content/internships.json, role "${r.slug}": ${m}`); };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug)) bad("slug must be lowercase-hyphen");
  if (r.slug === CLOSED) bad(`"${CLOSED}" is a reserved address`);
  if (!r.open) return r;
  if (r.feeToApply !== 0) bad("feeToApply must be 0. We never charge anyone to apply");
  if (typeof r.feeToJoin !== "number") bad("feeToJoin must be a number, 0 for none");
  for (const k of ["title", "stipend", "hoursPerWeek"] as const) if (!r[k]?.trim()) bad(`${k} is missing (for no stipend write "Unpaid")`);
  if (!r.remote && !r.location?.trim()) bad("location is missing");
  for (const k of ["datePosted", "validThrough"] as const) if (!/^\d{4}-\d\d-\d\d$/.test(r[k])) bad(`${k} must be YYYY-MM-DD`);
  for (const k of ["tasks", "skills", "selection"] as const) if (!r[k]?.length) bad(`${k} needs at least one line`);
  return r;
}
// With no roles listed the export still needs one address for app/internships/[role], or Next stops the build.
export const CLOSED = "closed";

/** Google bars job posts that charge applicants, so asking for this markup on a role with any fee is a build error. */
export function jobPosting(r: Role) {
  if (r.feeToApply !== 0 || r.feeToJoin !== 0) throw new Error(`Role "${r.slug}" has a fee, so it must not carry JobPosting markup.`);
  if (!r.open) throw new Error(`Role "${r.slug}" is closed, so it must not carry JobPosting markup.`);
  const li = (h: string, a: string[]) => `<p>${h}</p><ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  return {
    "@context": "https://schema.org", "@type": "JobPosting", title: r.title, employmentType: "INTERN",
    description: `${li("What you will do", r.tasks)}${li("Skills", r.skills)}${li("How selection works", r.selection)}<p>Stipend: ${esc(r.stipend)}. Hours a week: ${esc(r.hoursPerWeek)}. Length: ${r.durationWeeks} weeks.</p>`,
    datePosted: r.datePosted, validThrough: `${r.validThrough}T23:59:59+05:30`, url: `${site.url}/internships/${r.slug}/`, directApply: true,
    identifier: { "@type": "PropertyValue", name: site.name, value: r.slug }, totalJobOpenings: r.places,
    hiringOrganization: { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, sameAs: site.url, logo: `${site.url}/logo.png` },
    ...(r.remote
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }
      : { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, addressRegion: site.address.region, postalCode: site.address.postal, addressCountry: site.address.country } } }),
  };
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
