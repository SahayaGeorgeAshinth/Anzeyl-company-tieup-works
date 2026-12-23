// Loads and checks content/articles/*.json, works out which are live, and is shared by build-content.mjs and tests.
//   node scripts/articles.mjs --dir <folder> [slug ...]   checks a folder of drafts and prints every problem
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const BLOCKS = { p: ["x"], ul: ["items"], ol: ["items"], table: ["head", "rows"], code: ["x"], copy: ["label", "x"], note: ["x"], h3: ["x"] };
export const SERVICES = ["whatsapp-chatbot", "document-ai", "workflow-automation", "ai-chatbot", "custom-software", "website-development", "mobile-app-development"];
export const articlePath = (a) => `/${a.audience === "business" ? "business-guides" : "guides"}/${a.slug}/`;

export function knownRoutes(articles) {
  const r = new Set(["/", "/services/", "/services/whatsapp-chatbot/clinics/", "/work/learning-portal/", "/about/", "/contact/", "/students/", "/internships/", "/courses/", "/guides/",
    "/business-guides/", "/practice/", "/mock-tests/", "/study-materials/", "/tools/whatsapp-cost-calculator/", "/tools/project-brief/", "/tools/internship-readiness/", "/how-we-make-guides/", "/privacy/", "/terms/"]);
  for (const s of SERVICES) r.add(`/services/${s}/`);
  for (const c of read("content/courses.json").courses) {
    r.add(`/courses/${c.slug}/`); r.add(`/practice/${c.slug}/`); r.add(`/mock-tests/${c.mock.slug}/`);
    for (const l of c.lessons) r.add(`/study-materials/${c.slug}/${l.slug}/`);
  }
  for (const a of articles) r.add(articlePath(a));
  return r;
}

/** Every string a reader sees, for word counts and link checks. */
export function texts(a) {
  const out = [...a.intro, ...a.takeaways];
  for (const s of a.sections) { out.push(s.h); for (const b of s.blocks) out.push(...[b.x, b.label, b.caption].filter(Boolean), ...(b.items ?? []), ...(b.head ?? []), ...(b.rows ?? []).flat()); }
  for (const [q, x] of a.faq) out.push(q, x);
  return out;
}
const words = (a) => texts(a).join(" ").replace(/\]\([^)]*\)/g, "]").split(/\s+/).filter(Boolean).length;

/** The same as slugify in web/src/components/Rich.tsx: how a heading becomes the address its contents link jumps to. */
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Already used by other parts of an article page.
const TAKEN = ["main", "navlist", "faq", "sources", "rel-h", "contact", "lead", "lgnb", "lgns", "lgfb", "lgfs"];

// Real days only: new Date() moves 31 February to March and makes "Invalid Date" of month 13.
const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);

export function check(a, { routes, courses }) {
  const e = [];
  const need = (ok, m) => { if (!ok) e.push(m); };
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug ?? ""), "slug must be lowercase-hyphen");
  need(["business", "student"].includes(a.audience), "audience must be business or student");
  for (const k of ["cluster", "title", "seo", "description", "query", "updated"]) need(typeof a[k] === "string" && a[k].trim(), `${k} is missing`);
  if (e.length) return e;
  need(a.title.length <= 70, `title is ${a.title.length} characters (max 70)`);
  need(a.seo.length <= 51, `seo is ${a.seo.length} characters (max 51)`);
  need(a.description.length >= 70 && a.description.length <= 155, `description is ${a.description.length} characters (70 to 155)`);
  need(a.course === null || courses.has(a.course), `unknown course ${a.course}`);
  need(a.service === null || SERVICES.includes(a.service), `unknown service ${a.service}`);
  need(a.hold === null || (typeof a.hold === "string" && a.hold), "hold must be null or a reason");
  need(isDay(a.updated), "updated must be a real date, YYYY-MM-DD");
  need(Array.isArray(a.intro) && a.intro.length >= 1, "intro needs at least one paragraph");
  need(Array.isArray(a.takeaways) && a.takeaways.length >= 3 && a.takeaways.length <= 6, "3 to 6 takeaways");
  need(Array.isArray(a.sections) && a.sections.length >= 3, "at least 3 sections");
  need(Array.isArray(a.faq) && a.faq.length >= 2 && a.faq.every((f) => Array.isArray(f) && f.length === 2), "at least 2 faq pairs");
  need(Array.isArray(a.sources) && a.sources.every((s) => s.title && /^https:\/\//.test(s.url)), "sources need a title and an https url");
  need(Array.isArray(a.related), "related must be a list");
  if (e.length) return e;
  const hs = new Set(), ids = new Set(TAKEN);
  for (const s of a.sections) {
    need(s.h && !hs.has(s.h), `duplicate or missing heading "${s.h}"`); hs.add(s.h);
    const id = slugify(s.h ?? "");
    need(id && !ids.has(id), `heading "${s.h}" needs different words: its contents link would jump to the wrong place`); ids.add(id);
    need(Array.isArray(s.blocks) && s.blocks.length, `section "${s.h}" is empty`);
    for (const b of s.blocks ?? []) {
      const f = BLOCKS[b.t];
      if (!f) { e.push(`unknown block type ${b.t} in "${s.h}"`); continue; }
      for (const k of f) need(b[k] !== undefined && b[k].length, `${b.t} block in "${s.h}" needs ${k}`);
      if (b.t === "table") need(b.rows.every((r) => r.length === b.head.length), `table in "${s.h}" has uneven rows`);
    }
  }
  if (e.length) return e;
  const all = texts(a);
  for (const t of all) for (const m of t.matchAll(/\]\(([^)\s]+)\)/g)) {
    const h = m[1].split("#")[0].split("?")[0];
    if (h.startsWith("/")) need(routes.has(h), `link to a page that does not exist: ${h}`);
    else need(h === "" || h.startsWith("https://"), `link must be / or https: ${m[1]}`);
  }
  for (const s of a.related) need([...routes].some((r) => r.endsWith(`guides/${s}/`)), `unknown related article ${s}`);
  need(!/anzeylsolutions\.in|90955/.test(all.join(" ")), "never type the domain or phone number into an article");
  need(!/[—–]/.test(all.join(" ")), "no em or en dashes in the text");
  return e;
}

export function loadArticles(dir = "content/articles") {
  const base = dir.startsWith("/") ? dir : join(root, dir);
  return !existsSync(base) ? [] : readdirSync(base).filter((f) => f.endsWith(".json")).sort().map((f) => {
    let a; try { a = JSON.parse(readFileSync(join(base, f), "utf8")); } catch (x) { return { slug: f.replace(/\.json$/, ""), bad: `not valid JSON: ${x.message}` }; }
    return a.slug === f.replace(/\.json$/, "") ? a : { ...a, bad: `file name ${f} must match slug ${a.slug}` };
  });
}

/** Topics we mean to write (content/topics.json) that have no file yet. Articles may link to them; the link shows as words until then. */
export function planned(articles) {
  const have = new Set(articles.map((a) => a.slug));
  return existsSync(join(root, "content/topics.json")) ? read("content/topics.json").filter((t) => !t.later && !have.has(t.slug)) : [];
}

/** Adds minutes, published and released. See content/release.json for the schedule. A held article keeps its place in
 *  the queue, so setting or clearing a hold never moves the others or takes a live page down. */
export function schedule(articles, rel = read("content/release.json"), today = new Date().toISOString().slice(0, 10), all = process.env.RELEASE_ALL === "1") {
  const pos = new Map(rel.order.map((s, i) => [s, i]));
  const queue = [...articles].sort((a, b) => (pos.get(a.slug) ?? 1e6) - (pos.get(b.slug) ?? 1e6) || a.slug.localeCompare(b.slug));
  const day = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const at = new Map(queue.map((a, i) => {
    const wait = i < rel.initial ? 0 : 1 + Math.floor((i - rel.initial) / rel.perWeek);
    return [a.slug, rel.launchDate ? day(rel.launchDate, wait * 7) : wait === 0 ? a.updated : null];
  }));
  return articles.map((a) => {
    const d = at.get(a.slug) ?? null;
    const released = !a.hold && (all || (d !== null && (!rel.launchDate || d <= today)));
    const published = d ?? a.updated;
    return { ...a, minutes: Math.max(1, Math.round(words(a) / 200)), words: words(a), published, updated: a.updated > published ? a.updated : published, released };
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--dir");
  const dir = i > 0 ? process.argv[i + 1] : "content/articles";
  const only = process.argv.slice(2).filter((x, k, l) => x !== "--dir" && l[k - 1] !== "--dir");
  const drafts = loadArticles(dir), have = loadArticles();
  const routes = knownRoutes([...have, ...drafts, ...planned([...have, ...drafts])]);
  const courses = new Set(read("content/courses.json").courses.map((c) => c.slug));
  let bad = 0;
  for (const a of drafts) {
    if (only.length && !only.includes(a.slug)) continue;
    const p = a.bad ? [a.bad] : check(a, { routes, courses });
    if (p.length) { bad++; console.log(`FAIL ${a.slug}\n  - ${p.join("\n  - ")}`); } else console.log(`ok   ${a.slug} (${words(a)} words)`);
  }
  process.exit(bad ? 1 : 0);
}
