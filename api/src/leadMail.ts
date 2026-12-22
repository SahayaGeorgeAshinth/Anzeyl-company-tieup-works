// The two emails sent about an enquiry: the alert to the team, and the optional confirmation to the person.
import facts from "../../content/facts.json" with { type: "json" };
import { isStudent } from "./validate.js";
import type { Lead } from "./store.js";

export const leadRef = (id: string) => id.slice(0, 6).toUpperCase();
/** Joins the lines that apply; false leaves a line out, "" is a blank line. */
const lines = (all: (string | false)[]) => all.filter((x) => x !== false).join("\n");
const SHORT: Record<string, string> = { "An internship": "Internship", "A course": "Course" };
const shownPhone = (p: string) => p.replace(/^\+91([6-9]\d{4})(\d{5})$/, "$1 $2");

export function alertEmail(l: Lead, siteUrl: string, saved: boolean): { subject: string; text: string } {
  const student = isStudent(l.area), area = SHORT[l.area] ?? l.area;
  const what = !l.topic ? area : student ? `${area} (${l.topic})` : l.topic;
  return {
    subject: `${saved ? "" : "NOT SAVED: copy this enquiry. "}[${student ? "STUDENT" : "BUSINESS"}] ${what}: ${l.name}, ${shownPhone(l.phone) || l.email}`,
    text: lines([
      !saved && "NOT SAVED: copy this enquiry. The website could not store it, so it is not in the leads dashboard.\n",
      !!l.phone && `Call: tel:${l.phone}`,
      // Landline numbers that can be told apart from mobiles get no WhatsApp link.
      !!l.phone && !/^\+91[1-5]/.test(l.phone) && `WhatsApp (if they use it on this number): https://wa.me/${l.phone.slice(1)}`,
      !!l.email && `Email: ${l.email}`,
      "",
      `Name: ${l.name}`,
      !!l.phone && `Phone: ${l.phone}`,
      !!l.company && `Company: ${l.company}`,
      `Interested in: ${l.area}`,
      !!l.topic && `Topic: ${l.topic}`,
      !!l.problem && `Message: ${l.problem}`,
      `Agreed to later messages: ${l.consentUpdates ? "yes" : "no"}`,
      `Page: ${l.page}`,
      !!l.source && `Source: ${l.source}`,
      `Received: ${l.createdAt}`,
      `Reference: ${leadRef(l.id)}`,
      "",
      `Open the leads dashboard: ${siteUrl}/admin/`,
    ]),
  };
}

const NEXT: Record<string, [string, string]> = {
  "An internship": ["Our study guides may help while you wait", "/guides/"],
  "A course": ["You can look through the courses here", "/courses/"],
  "Mock tests": ["You can take a mock test here", "/mock-tests/"],
};
/** Goes to an address we have not verified, so it never repeats anything the visitor typed (name, message, topic). */
export function confirmationEmail(l: Lead, c: { siteName: string; siteUrl: string; phone?: string; email?: string }): { subject: string; text: string } {
  const [line, path] = NEXT[l.area] ?? ["Our guides for businesses may help while you wait", "/business-guides/"];
  const reply = facts.replyPromise;
  return {
    subject: `We have your enquiry (${leadRef(l.id)})`,
    text: lines([
      `Thank you for contacting ${c.siteName}. We have your enquiry.`, "",
      `Reference: ${leadRef(l.id)}`,
      `You asked about: ${l.area}`,
      // An email can't be taken back, so only a reply time Anzeyl has confirmed is promised.
      reply.confirmed && !!reply.value && `We reply ${reply.value}.`,
      "",
      !!c.phone && `Call: ${c.phone}`,
      !!c.email && `Email: ${c.email}`,
      `Contact page: ${c.siteUrl}/contact/`, "",
      `${line}: ${c.siteUrl}${path}`, "",
      "If you did not send this enquiry, you can ignore this email.",
    ]),
  };
}
