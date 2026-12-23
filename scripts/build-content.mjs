#!/usr/bin/env node
// Splits content/courses.json into:
//   web/src/generated/content.json  -> everything the browser may see (NO mock test answers)
//   api/src/generated/answers.json  -> mock test answer keys, bundled only into the API Lambda
// and turns content/articles/*.json into web/src/generated/articles.json (only the ones that are live, see
// content/release.json) plus article-index.json (slug and state of every article written or planned, for links and tests).
// content/facts.json becomes web/src/generated/facts.json with the values only: our notes stay out of the browser.
// Practice questions keep their answers on purpose: practice shows explanations instantly.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadArticles, check, knownRoutes, planned, schedule } from "./articles.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = JSON.parse(readFileSync(join(root, "content/courses.json"), "utf8"));

const fail = (m) => { console.error(`content error: ${m}`); process.exit(1); };
const slugs = new Set();
const qids = new Set();
const text = (v) => typeof v === "string" && v.trim() !== "";
const list = (v, where, min = 1) => { if (!Array.isArray(v) || v.length < min) fail(`${where} needs at least ${min}`); return v; };
const checkQ = (q, where) => {
  if (!q || typeof q.id !== "string" || !/^[a-z0-9-]{1,60}$/.test(q.id) || qids.has(q.id)) fail(`duplicate, missing or badly named question id ${q?.id} in ${where}`);
  qids.add(q.id);
  if (!text(q.q)) fail(`${q.id}: the question text is missing`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 || !q.options.every(text)) fail(`${q.id}: 2 to 6 options, none empty`);
  if (new Set(q.options.map((o) => o.trim())).size !== q.options.length) fail(`${q.id}: two options are the same`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${q.id}: answer out of range`);
  // The result screen shows this for every question, right or wrong.
  if (!text(q.explain)) fail(`${q.id}: the explanation is missing`);
};

const web = { courses: [] };
const answers = {};
// A missing list would otherwise crash the build with a TypeError, or build pages with nothing on them.
for (const c of list(src.courses, "courses.json courses")) {
  if (!/^[a-z0-9-]{1,60}$/.test(c?.slug ?? "") || slugs.has(c.slug)) fail(`bad course slug ${c?.slug}`);
  slugs.add(c.slug);
  if (!text(c.title)) fail(`${c.slug}: the title is missing`);
  const lessonSlugs = new Set();
  for (const l of list(c.lessons, `${c.slug} lessons`)) {
    if (!/^[a-z0-9-]{1,80}$/.test(l?.slug ?? "") || lessonSlugs.has(l.slug)) fail(`${c.slug}: bad or repeated lesson slug ${l?.slug}`);
    lessonSlugs.add(l.slug);
    if (!text(l.title)) fail(`${c.slug}/${l.slug}: the title is missing`);
  }
  list(c.practice, `${c.slug} practice`).forEach((q) => checkQ(q, c.slug));
  const m = c.mock;
  // The API's mock address only takes a-z, 0-9 and hyphens, up to 60.
  if (!/^[a-z0-9-]{1,60}$/.test(m?.slug ?? "") || slugs.has(m.slug)) fail(`bad mock slug ${m?.slug} in ${c.slug}`);
  slugs.add(m.slug);
  if (!Number.isInteger(m.minutes) || m.minutes < 1 || m.minutes > 300) fail(`${m.slug}: minutes must be a whole number from 1 to 300`);
  list(m.questions, `${m.slug} questions`).forEach((q) => checkQ(q, m.slug));
  answers[m.slug] = {
    course: c.slug,
    title: m.title,
    minutes: m.minutes,
    questions: m.questions.map(({ id, answer, explain, options }) => ({ id, answer, explain, count: options.length })),
  };
  web.courses.push({
    ...c,
    mock: { ...m, questions: m.questions.map(({ id, q, options }) => ({ id, q, options })) },
  });
}

const articles = loadArticles(), later = planned(articles);
const ctx = { routes: knownRoutes([...articles, ...later]), courses: new Set(src.courses.map((c) => c.slug)) };
for (const a of articles) { const p = a.bad ? [a.bad] : check(a, ctx); if (p.length) fail(`article ${a.slug}: ${p.join("; ")}`); }
const dated = schedule(articles);

const out = (p, data) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(data, null, 2) + "\n"); };
out(join(root, "web/src/generated/content.json"), web);
out(join(root, "web/src/generated/articles.json"), dated.filter((a) => a.released));
out(join(root, "web/src/generated/article-index.json"), [...dated, ...later.map((t) => ({ ...t, released: false, hold: null }))].map(({ slug, audience, title, released, hold }) => ({ slug, audience, title, released, hold })));
const facts = JSON.parse(readFileSync(join(root, "content/facts.json"), "utf8"));
out(join(root, "web/src/generated/facts.json"), Object.fromEntries(Object.entries(facts).filter(([k]) => !k.startsWith("_")).map(([k, f]) => [k, f.value])));
out(join(root, "api/src/generated/answers.json"), answers);
if (web.courses.some((c) => c.mock.questions.some((q) => "answer" in q || "explain" in q))) fail("mock answers leaked into web content");
console.log(`content: ${web.courses.length} courses, ${Object.keys(answers).length} mock tests, ${qids.size} questions`);
console.log(`articles: ${dated.filter((a) => a.released).length} live, ${dated.filter((a) => !a.released && !a.hold).length} scheduled, ${dated.filter((a) => a.hold).length} on hold`);
