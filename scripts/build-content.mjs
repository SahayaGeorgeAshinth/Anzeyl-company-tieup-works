#!/usr/bin/env node
// Splits content/courses.json into:
//   web/src/generated/content.json  -> everything the browser may see (NO mock test answers)
//   api/src/generated/answers.json  -> mock test answer keys, bundled only into the API Lambda
// Practice questions keep their answers on purpose: practice shows explanations instantly.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = JSON.parse(readFileSync(join(root, "content/courses.json"), "utf8"));

const fail = (m) => { console.error(`content error: ${m}`); process.exit(1); };
const slugs = new Set();
const qids = new Set();
const checkQ = (q, where) => {
  if (!q.id || qids.has(q.id)) fail(`duplicate or missing question id ${q.id} in ${where}`);
  qids.add(q.id);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) fail(`${q.id}: 2 to 6 options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${q.id}: answer out of range`);
};

const web = { courses: [] };
const answers = {};
for (const c of src.courses) {
  if (!/^[a-z0-9-]+$/.test(c.slug) || slugs.has(c.slug)) fail(`bad course slug ${c.slug}`);
  slugs.add(c.slug);
  c.practice.forEach((q) => checkQ(q, c.slug));
  const m = c.mock;
  if (!/^[a-z0-9-]+$/.test(m.slug) || slugs.has(m.slug)) fail(`bad mock slug ${m.slug}`);
  slugs.add(m.slug);
  m.questions.forEach((q) => checkQ(q, m.slug));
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

const out = (p, data) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(data, null, 2) + "\n"); };
out(join(root, "web/src/generated/content.json"), web);
out(join(root, "api/src/generated/answers.json"), answers);
if (web.courses.some((c) => c.mock.questions.some((q) => "answer" in q || "explain" in q))) fail("mock answers leaked into web content");
console.log(`content: ${web.courses.length} courses, ${Object.keys(answers).length} mock tests, ${qids.size} questions`);
