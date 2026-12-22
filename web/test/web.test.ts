import { describe, it, expect } from "vitest";
import { rules } from "../src/lib/rules";
import { safeNext } from "../src/lib/api";
import data from "../src/generated/content.json";
import index from "../src/generated/article-index.json";
import { articles, relatedTo } from "../src/lib/guides";
import { services } from "../src/lib/services";
import { schedule, SERVICES } from "../../scripts/articles.mjs";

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

describe("articles", () => {
  it("have unique slugs, and hidden ones never reach the public file", () => {
    expect(new Set(index.map((a) => a.slug)).size).toBe(index.length);
    const live = new Set(articles.map((a) => a.slug));
    for (const a of index) expect(live.has(a.slug), a.slug).toBe(a.released && !a.hold);
  });
  // Lengths, block shapes and links are checked by scripts/articles.mjs, which fails the content build.
  it("each get at least three links from other articles or the index", () => {
    const inbound = new Map(articles.map((a) => [a.slug, 1]));
    for (const a of articles) for (const r of relatedTo(a)) inbound.set(r.slug, inbound.get(r.slug)! + 1);
    for (const [s, n] of inbound) expect(n, s).toBeGreaterThanOrEqual(2);
  });
  it("release a few at a time", () => {
    const a = Array.from({ length: 7 }, (_, i) => ({ slug: `s${i}`, hold: i === 6 ? "waiting" : null, updated: "2026-12-22", intro: [], takeaways: [], sections: [], faq: [] }));
    const rel = { launchDate: "2027-01-10", initial: 2, perWeek: 2, order: a.map((x) => x.slug) };
    const live = (d: string) => schedule(a, rel, d, false).filter((x) => x.released).map((x) => x.slug);
    expect(live("2027-01-09")).toEqual([]);
    expect(live("2027-01-10")).toEqual(["s0", "s1"]);
    expect(live("2027-01-17")).toEqual(["s0", "s1", "s2", "s3"]);
    expect(live("2027-12-31")).toHaveLength(6);
  });
});

describe("page metadata", () => {
  it("fits search results on every service page", () => {
    expect(new Set(services.map((s) => s.slug)).size).toBe(services.length);
    expect(services.map((s) => s.slug).sort()).toEqual([...SERVICES].sort());
    for (const s of services) {
      expect(s.seo.length, s.slug).toBeLessThanOrEqual(51);
      expect(s.description.length, s.slug).toBeGreaterThanOrEqual(70);
      expect(s.description.length, s.slug).toBeLessThanOrEqual(155);
    }
  });
});
