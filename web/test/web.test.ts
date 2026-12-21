import { describe, it, expect } from "vitest";
import { rules } from "../src/lib/rules";
import { safeNext } from "../src/lib/api";
import data from "../src/generated/content.json";
import { guides } from "../src/lib/guides";

describe("form rules (mirror of the API)", () => {
  it("accepts Indian mobile numbers in common formats", () => {
    for (const p of ["9876543210", "98765 43210", "+91 98765 43210", "+91-98765-43210"]) expect(rules.phone!(p)).toBe(true);
    for (const p of ["12345", "5876543210", "98765"]) expect(rules.phone!(p)).not.toBe(true);
  });
  it("accepts names with Indian scripts and initials", () => {
    for (const n of ["Nagoor Meeran I", "Afsal Rahuman R.", "பிரியா", "D'Souza"]) expect(rules.name!(n)).toBe(true);
    expect(rules.name!("<b>x</b>")).not.toBe(true);
  });
});

describe("login redirect", () => {
  it("only allows same-site paths", () => {
    expect(safeNext("/mock-tests/x/")).toBe("/mock-tests/x/");
    for (const bad of ["//evil.example", "https://evil.example", "javascript:alert(1)", null]) expect(safeNext(bad)).toBe("/dashboard/");
  });
});

describe("public content", () => {
  it("never contains mock test answers", () => {
    for (const c of data.courses) for (const q of c.mock.questions) {
      expect(q).not.toHaveProperty("answer");
      expect(q).not.toHaveProperty("explain");
    }
  });
});

describe("study guides", () => {
  const routes = new Set<string>(["/", "/courses/", "/students/", "/guides/", "/practice/", "/mock-tests/", "/study-materials/", "/contact/"]);
  for (const c of data.courses) {
    routes.add(`/courses/${c.slug}/`); routes.add(`/practice/${c.slug}/`); routes.add(`/mock-tests/${c.mock.slug}/`);
    for (const l of c.lessons) routes.add(`/study-materials/${c.slug}/${l.slug}/`);
  }
  for (const g of guides) routes.add(`/guides/${g.slug}/`);
  const courseSlugs = new Set(data.courses.map((c) => c.slug));

  it("have unique slugs and search-friendly title and description lengths", () => {
    expect(new Set(guides.map((g) => g.slug)).size).toBe(guides.length);
    for (const g of guides) {
      expect(g.seo.length, g.slug).toBeLessThanOrEqual(51);
      expect(g.description.length, g.slug).toBeGreaterThanOrEqual(70);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(155);
      if (g.course) expect(courseSlugs.has(g.course), g.slug).toBe(true);
    }
  });
  it("only link to pages that exist", () => {
    for (const g of guides) {
      const text = [...g.intro, ...g.sections.flatMap((s) => [...(s.p ?? []), ...(s.list ?? []), ...(s.after ?? [])])].join(" ");
      for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const href = m[1]!.split("#")[0]!;
        if (href.startsWith("/")) expect(routes.has(href), `${g.slug} -> ${href}`).toBe(true);
      }
    }
  });
});
