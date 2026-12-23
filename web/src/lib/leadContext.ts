// What an enquiry is about, worked out from the page it came from. The dock, the contact cards and the form all use
// this, so the team can sort chats and leads at a glance. Pure data and small helpers: safe in server and client code.
// Page text only: never put a visitor's name or number in a link before they choose to send it.
import { PROBLEM_MAX, TOPIC_MAX } from "./rules";

export type Variant = "business" | "student";
export const AREAS: Record<Variant, string[]> = {
  business: ["AI software", "Custom software", "A website or app", "Digital growth", "Something else"],
  student: ["An internship", "A course", "Mock tests", "Something else"],
};
export interface LeadContext { variant: Variant; area: string; topic: string; code: string; message: string }

/** Wording beside the "keep me posted" box. The API stores a version of it, so change both together. */
export const UPDATES_TEXT = "Also tell me about new internships, courses or guides on WhatsApp or email. You can stop any time.";

const B = "business", S = "student";
// [path prefix, code, variant, area, topic, what the visitor is asking about]. The longest matching prefix wins.
const PAGES: [string, string, Variant, string, string, string][] = [
  ["/services/whatsapp-chatbot/clinics/", "CLN", B, "AI software", "Clinic WhatsApp chatbot", "a WhatsApp chatbot for a clinic"],
  ["/services/whatsapp-chatbot/", "WAB", B, "AI software", "WhatsApp chatbot", "a WhatsApp chatbot"],
  ["/services/ai-chatbot/", "BOT", B, "AI software", "Website chatbot", "a website chatbot"],
  ["/services/document-ai/", "DOC", B, "AI software", "Document AI", "document AI"],
  ["/services/workflow-automation/", "AUT", B, "AI software", "Workflow automation", "workflow automation"],
  ["/services/custom-software/", "SOF", B, "Custom software", "Custom software", "custom software"],
  ["/services/website-development/", "WEB", B, "A website or app", "Website", "a website"],
  ["/services/mobile-app-development/", "APP", B, "A website or app", "Mobile app", "a mobile app"],
  ["/services/", "SVC", B, "", "", "your services"],
  ["/tools/whatsapp-cost-calculator/", "CAL", B, "AI software", "WhatsApp chatbot", "WhatsApp costs"],
  ["/tools/project-brief/", "BRF", B, "", "Project brief", "a project brief"],
  ["/work/learning-portal/", "POR", B, "Custom software", "Learning portal", "a learning portal"],
  ["/business-guides/", "BIZ", B, "", "", "a business guide"],
  ["/about/", "ABT", B, "", "", "Anzeyl"],
  ["/internships/", "INT", S, "An internship", "Internship", "an internship"],
  ["/tools/internship-readiness/", "RDY", S, "An internship", "Internship", "an internship"],
  ["/courses/", "CRS", S, "A course", "", "a course"],
  ["/mock-tests/", "MCK", S, "Mock tests", "", "mock tests"],
  ["/practice/", "PRA", S, "", "", "the practice questions"],
  ["/study-materials/", "STM", S, "", "", "the study materials"],
  ["/guides/", "GDE", S, "", "", "a study guide"],
  ["/students/", "STU", S, "", "", "courses and internships"],
  ["/dashboard/", "ACC", S, "", "", "my student account"],
  ["/login/", "ACC", S, "", "", "my student account"],
  ["/signup/", "ACC", S, "", "", "my student account"],
  ["/forgot-password/", "ACC", S, "", "", "my student account"],
  ["/reset-password/", "ACC", S, "", "", "my student account"],
  ["/contact/", "CON", B, "", "", ""],
  ["/", "GEN", B, "", "", ""],
];
const SORTED = [...PAGES].sort((a, b) => b[0].length - a[0].length);
const ask = (about: string, code: string) => `Hi Anzeyl, ${about ? `I'm asking about ${about}` : "I have a question"}. (Ref ${code})`;

// "data-analytics" -> "data analytics", keeping short forms in capitals.
const words = (slug: string) => slug.replace(/-/g, " ").replace(/\b(ai|ml|sql|vtu)\b/g, (w) => w.toUpperCase());

export function leadContext(path: string): LeadContext {
  const p = path.endsWith("/") ? path : `${path}/`;
  const [, code, variant, area, topic, about] = SORTED.find(([prefix]) => p.startsWith(prefix)) ?? PAGES.at(-1)!;
  const course = p.match(/^\/courses\/([a-z0-9-]+)\/$/)?.[1];
  if (course) { const w = words(course); return { variant, area, topic: w[0]!.toUpperCase() + w.slice(1), code, message: ask(`the ${w} course`, code) }; }
  return { variant, area, topic, code, message: ask(about, code) };
}
/** WhatsApp text for a page. A topic the page set itself (an article, a role) is named when the path has none. */
export function waText(path: string, topic?: string, student?: boolean): string {
  const c = leadContext(path);
  if (topic && !c.topic) return `Hi Anzeyl, my question is about: ${topic}. (Ref ${c.code})`;
  if (student && c.variant === B) return `Hi Anzeyl, I'm a student and I have a question. (Ref ${c.code}-STU)`;
  return c.message;
}

/** Text from an address (?topic=, ?q=) is shown on the page, so keep plain characters only. */
export const cleanTopic = (v: string) => v.replace(/[^\p{L}\p{M}\p{N} .,&()'/+-]/gu, "").replace(/\s+/g, " ").trim().slice(0, TOPIC_MAX);
/** Which side and which choice a named topic belongs to, for links like /contact/?topic=Document%20AI. */
export function topicHome(topic: string): { variant: Variant; area: string } | null {
  const t = topic.toLowerCase();
  const p = PAGES.find((x) => x[4] && x[4].toLowerCase() === t);
  return p ? { variant: p[2], area: p[3] } : null;
}

/** The enquiry as a WhatsApp message, for when saving it failed. Cut to a length every phone will open. */
export function rescueText(v: { name: string; about: string; problem: string; code: string }): string {
  const chars = [...v.problem];
  const problem = chars.length > 600 ? `${chars.slice(0, 600).join("")}...` : v.problem;
  return [`Hi Anzeyl,${v.name ? ` this is ${v.name}.` : ""}`, v.about && `I'm asking about: ${v.about}.`, problem, `(Ref ${v.code})`].filter(Boolean).join(" ");
}

/** Working hours as Anzeyl confirms them: days 0 (Sunday) to 6, 24-hour times, India time. */
export interface Hours { days: number[]; open: string; close: string }
export const isHours = (h: unknown): h is Hours => {
  const x = h as Hours | null;
  return !!x && Array.isArray(x.days) && x.days.length > 0 && x.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) && [x.open, x.close].every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)) && x.open < x.close;
};
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const clock = (t: string) => { const [h, m] = t.split(":").map(Number) as [number, number]; return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`; };
export function hoursLine(h: unknown): string | null {
  if (!isHours(h)) return null;
  const d = [...new Set(h.days)].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); // the week starts on Monday
  const run = d.length > 2 && d.every((x, i) => i === 0 || (x + 6) % 7 === ((d[i - 1]! + 6) % 7) + 1);
  return `${run ? `${DAYS[d[0]!]} to ${DAYS[d.at(-1)!]}` : d.map((x) => DAYS[x]).join(", ")}, ${clock(h.open)} to ${clock(h.close)}`;
}
/** When we reply, worked out in India time. Null unless Anzeyl has confirmed both its hours and its reply promise. */
export function replyLine(h: unknown, promise: string | null, now: Date): string | null {
  if (!isHours(h) || !promise) return null;
  const ist = new Date(now.getTime() + 330 * 60_000);
  const day = ist.getUTCDay(), time = ist.toISOString().slice(11, 16);
  if (h.days.includes(day) && time < h.close) return `We reply ${promise}.`;
  for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (h.days.includes(d)) return `We are closed now. We reply on ${DAYS[d]}.`; }
  return null;
}

// ---- Carrying text into the form (hero box, calculators, the brief builder) ----
export const PREFILL = "anzeyl_prefill";
/** Puts text in the message box of the form on this page, or keeps it for the form on the Contact page. */
export function toEnquiry(text: string, contact = "/contact/") {
  const box = document.querySelector<HTMLTextAreaElement>("#lead [name=problem]");
  if (!box) {
    let to = contact;
    // With storage blocked or full, the text goes in the address, as it does before this script loads. The form takes it out again.
    try { if (text) sessionStorage.setItem(PREFILL, text.slice(0, PROBLEM_MAX)); } catch { to += `?${new URLSearchParams({ q: [...text].slice(0, 500).join("") })}`; }
    location.href = to; return;
  }
  if (text) box.value = text.slice(0, PROBLEM_MAX);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Stacked (980px and below), the form is under the contact cards, so scroll to the field itself.
  const name = document.querySelector<HTMLInputElement>("#lead [name=name]"), stacked = matchMedia("(max-width:980px)").matches;
  ((stacked ? name : document.getElementById("contact")) ?? box).scrollIntoView({ behavior: still ? "auto" : "smooth", block: stacked ? "center" : "start" });
  setTimeout(() => name?.focus({ preventScroll: true }), still ? 0 : 600);
}
