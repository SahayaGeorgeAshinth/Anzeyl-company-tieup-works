import { describe, it, expect } from "vitest";
import type { Metadata } from "next";
import { clip, fit, list, mid, rupees, spread } from "../src/components/studentText";
import { parseAttempt, saveState, secondsLeft, timeNote } from "../src/components/mockAttempt";
import { QUESTIONS, SELF, plan, readiness, type ReadyTrack, type SelfAnswer } from "../src/components/readiness";
import { CLOSED, checkRole, internshipRows, jobPosting } from "../src/app/internships/data";
import { forCourse } from "../src/app/courses/courseFacts";
import { courses, isFullLesson, lessonMinutes, lessonWords } from "../src/lib/content";
import type { FactKey } from "../src/lib/facts";
import type { Role } from "../src/lib/internships";
import sitemap from "../src/app/sitemap";
import { site } from "../src/site";
import * as students from "../src/app/students/page";
import * as coursesPage from "../src/app/courses/page";
import * as course from "../src/app/courses/[slug]/page";
import * as practiceIndex from "../src/app/practice/page";
import * as practice from "../src/app/practice/[slug]/page";
import * as mockIndex from "../src/app/mock-tests/page";
import * as mock from "../src/app/mock-tests/[slug]/page";
import * as materials from "../src/app/study-materials/page";
import * as lesson from "../src/app/study-materials/[course]/[lesson]/page";
import * as internships from "../src/app/internships/page";
import * as role from "../src/app/internships/[role]/page";
import * as ready from "../src/app/tools/internship-readiness/page";

const getter = (v: Partial<Record<FactKey, unknown>>) => (<T,>(k: FactKey) => (v[k] ?? null) as T | null);
const goodRole: Role = {
  slug: "ai-intern", title: "AI", open: true, datePosted: "2027-01-01", validThrough: "2099-01-31", location: "HSR Layout, Bengaluru", remote: false, stipend: "Unpaid",
  feeToApply: 0, feeToJoin: 0, hoursPerWeek: "20", durationWeeks: 8, places: 2, tasks: ["Clean <data>"], skills: ["Python"], selection: ["A short call"], mentor: null,
};

describe("text helpers", () => {
  it("keep AI, SQL and names in capitals mid-sentence", () => {
    expect(mid("AI and machine learning")).toBe("AI and machine learning");
    expect(mid("Full stack web development")).toBe("full stack web development");
    expect(mid("SQL Basics with Python and JavaScript")).toBe("SQL basics with Python and JavaScript");
  });
  it("fit, clip, list and rupees", () => {
    expect(fit(["a much longer option", "short", "tiny"], 10)).toBe("short");
    expect(clip("one two three four", 12)).toBe("one two...");
    expect(clip("one two three four", 12).length).toBeLessThanOrEqual(12);
    expect(list(["a", "b", "c"])).toBe("a, b and c");
    expect([rupees(0, "No fee"), rupees("0", "No fee"), rupees(150000, ""), rupees("Paid by project", "")]).toEqual(["No fee", "No fee", "Rs 1,50,000", "Paid by project"]);
  });
  it("spread covers the whole list without repeats", () => {
    const a = Array.from({ length: 23 }, (_, i) => i);
    const s = spread(a, 8);
    expect(new Set(s).size).toBe(8);
    expect(s.at(-1)).toBeGreaterThan(15);
    expect(spread([1, 2], 8)).toEqual([1, 2]);
  });
});

describe("mock test attempt", () => {
  const qs = [{ id: "a", q: "", options: ["1", "2"] }, { id: "b", q: "", options: ["1", "2"] }];
  const now = 1_800_000_000_000;
  it("reads back a saved attempt and drops answers that no longer fit", () => {
    expect(parseAttempt(JSON.stringify({ started: now - 5000, answers: { a: 1, b: 7, gone: 0 } }), qs, now)).toEqual({ started: now - 5000, answers: { a: 1 } });
  });
  it("ignores anything malformed", () => {
    for (const bad of [null, "", "{", "null", "[]", '{"answers":{}}', '{"started":"x"}', JSON.stringify({ started: now + 9e6 })]) expect(parseAttempt(bad, qs, now)).toBeNull();
  });
  it("only restores a result that covers every question", () => {
    const review = [{ id: "a", chosen: 1, answer: 1, correct: true, explain: "" }];
    const make = (r: unknown[]) => parseAttempt(JSON.stringify({ started: now - 1, answers: {}, result: { score: 1, total: 2, review: r, saved: false } }), qs, now);
    expect(make(review)?.result).toBeUndefined();
    expect(make([...review, { ...review[0], id: "b" }])?.result?.score).toBe(1);
  });
  it("counts from the start time, so leaving the page does not stop the clock", () => {
    expect(secondsLeft(now - 61_000, 10, now)).toBe(539);
    expect(secondsLeft(now - 9e6, 10, now)).toBe(0);
  });
  it("speaks at 5 minutes, 1 minute and 10 seconds only", () => {
    const heard = new Set(Array.from({ length: 900 }, (_, i) => timeNote(900 - i, 15)).filter(Boolean));
    expect([...heard]).toEqual(["5 minutes left.", "1 minute left.", "10 seconds left."]);
  });
});

describe("unsaved mock score", () => {
  it("offers a retry to a signed-in student and an account to a guest", () => {
    const r = { score: 1, total: 2, review: [], saved: false };
    expect(saveState(r, true)).toBe("failed");
    expect(saveState(r, false)).toBe("");
    expect(saveState({ ...r, saved: true }, true)).toBe("");
  });
});

describe("readiness check", () => {
  const c = courses[0]!;
  const t: ReadyTrack = { slug: c.slug, title: c.title, questions: spread(c.practice, QUESTIONS), lessons: [{ title: "L", href: "/study-materials/x/" }], practice: "/practice/x/", mock: "/mock-tests/x/", guide: null };
  const all = (v: SelfAnswer) => Object.fromEntries(SELF.map((s) => [s.id, v]));
  const right = Object.fromEntries(t.questions.map((q) => [q.id, q.answer]));
  it("puts every area in one list and never promises selection", () => {
    const best = readiness(t, right, all("Yes")), worst = readiness(t, {}, all("Not yet"));
    expect([best.weak.length, best.missed.length, best.right]).toEqual([0, 0, t.questions.length]);
    expect([worst.strong.length, worst.right, worst.missed.length]).toEqual([0, 0, t.questions.length]);
    expect(best.strong.length).toBe(worst.weak.length);
    expect(JSON.stringify([best, worst])).not.toMatch(/guarantee|selected|certificate/i);
  });
  it("does not call a low quiz score close", () => expect(readiness(t, {}, all("Yes")).headline).toBe("Build a little more first."));
  it("counts 'Partly' as something to work on", () => expect(readiness(t, right, all("Partly")).weak).toHaveLength(SELF.length));
  it("has a 4-week plan", () => expect(plan(t)).toHaveLength(4));
});

describe("internships", () => {
  it("leaves out every term that is not known", () => {
    expect(internshipRows(getter({}))).toEqual([]);
    expect(internshipRows(getter({ internshipFee: 0, internshipStipend: 5000 }))).toEqual([["Fee to join", "No fee"], ["Stipend", "Rs 5,000"]]);
    expect(internshipRows(getter({ internshipCertificate: false, internshipMentorReviews: "weekly" }))).toEqual([["Code review", "A mentor reviews your code, weekly"]]);
  });
  it("stops the build on a role that is incomplete or charges to apply", () => {
    expect(checkRole(goodRole)).toBe(goodRole);
    for (const bad of [{ feeToApply: 100 }, { stipend: "" }, { validThrough: "soon" }, { tasks: [] }, { slug: CLOSED }]) expect(() => checkRole({ ...goodRole, ...bad })).toThrow();
  });
  it("refuses job markup for a role with a fee or a closed one", () => {
    expect(() => jobPosting({ ...goodRole, feeToJoin: 1 })).toThrow(/fee/);
    expect(() => jobPosting({ ...goodRole, open: false })).toThrow(/closed/);
    const j = jobPosting(goodRole);
    expect(j).toMatchObject({ "@type": "JobPosting", employmentType: "INTERN", validThrough: "2099-01-31T23:59:59+05:30" });
    expect(j.description).toContain("Clean &lt;data&gt;");
  });
  it("always gives the export at least one page, and closed roles stay out of search", async () => {
    const params = role.generateStaticParams();
    expect(params.length).toBeGreaterThan(0);
    expect((await role.generateMetadata({ params: Promise.resolve({ role: CLOSED }) })).robots).toMatchObject({ index: false });
  });
});

describe("course facts", () => {
  it("accept one value for all courses or one per course", () => {
    expect(forCourse("courseFees", "x", getter({}))).toBeNull();
    expect(forCourse("courseFees", "x", getter({ courseFees: 100 }))).toBe(100);
    expect(forCourse("courseFees", "x", getter({ courseFees: { x: 5 } }))).toBe(5);
    expect(forCourse("courseFees", "y", getter({ courseFees: { x: 5 } }))).toBeNull();
  });
});

describe("lessons", () => {
  it("state a reading time that matches the words, and short ones stay out of search", async () => {
    for (const c of courses) for (const l of c.lessons) {
      expect(Math.abs(lessonMinutes(l) * 200 - lessonWords(l)), l.slug).toBeLessThanOrEqual(200);
      const m = await lesson.generateMetadata({ params: Promise.resolve({ course: c.slug, lesson: l.slug }) });
      expect(!!m.robots, l.slug).toBe(!isFullLesson(l));
    }
  });
});

describe("student page metadata", () => {
  it("fits search results, is unique, and matches the sitemap", async () => {
    const p = <T,>(v: T) => ({ params: Promise.resolve(v) });
    const pages: Metadata[] = [students.metadata, coursesPage.metadata, practiceIndex.metadata, mockIndex.metadata, materials.metadata, internships.metadata, ready.metadata];
    for (const c of courses) {
      pages.push(await course.generateMetadata(p({ slug: c.slug })), await practice.generateMetadata(p({ slug: c.slug })), await mock.generateMetadata(p({ slug: c.mock.slug })));
      for (const l of c.lessons) pages.push(await lesson.generateMetadata(p({ course: c.slug, lesson: l.slug })));
    }
    const listed = new Set(sitemap().map((e) => e.url.slice(site.url.length)));
    const seen = new Set<string>();
    for (const m of pages) {
      const title = m.title as string, path = m.alternates!.canonical as string, d = m.description!;
      expect(title.length, `${path} title: ${title}`).toBeLessThanOrEqual(51);
      expect(d.length, `${path}: ${d}`).toBeGreaterThanOrEqual(70);
      expect(d.length, `${path}: ${d}`).toBeLessThanOrEqual(155);
      expect(d, path).not.toMatch(/\bai\b|\bsql\b|[\u2013\u2014!]/);
      expect(m.openGraph, path).toMatchObject({ url: path, images: [{ url: "/og.png" }] });
      expect(listed.has(path), `${path} in the sitemap`).toBe(!m.robots);
      expect(seen.has(title), `duplicate title ${title}`).toBe(false);
      seen.add(title);
    }
  });
});
