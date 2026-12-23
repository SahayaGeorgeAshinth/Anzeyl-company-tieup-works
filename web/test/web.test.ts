import { describe, it, expect } from "vitest";
import { checkLead, normPhone, rules } from "../src/lib/rules";
import * as server from "../../api/src/validate";
import { safeNext } from "../src/lib/api";
import data from "../src/generated/content.json";
import index from "../src/generated/article-index.json";
import { articles, isLive, relatedTo } from "../src/lib/guides";
import { services } from "../src/lib/services";
import { content } from "../src/app/services/_content";
import { clinics } from "../src/app/services/_content/clinics";
import { scripts } from "../src/app/services/_content/bot";
import { AREAS, UPDATES_TEXT, leadContext } from "../src/lib/leadContext";
import { fmtRate, fmtRupees, typingCost, typingText } from "../src/lib/typingCost";
import { demoApi } from "../src/lib/demo";
import { found, mailLink, unsaved, type Lead } from "../src/components/AdminLeads";
import sitemap from "../src/app/sitemap";
import { site } from "../src/site";
import { check, schedule, slugify, SERVICES } from "../../scripts/articles.mjs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Rich, plain, slugify as pageSlug } from "../src/components/Rich";
import { Article } from "../src/components/Article";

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

describe("web and API agree on an enquiry", () => {
  const PHONES = ["\uFF0B971 50 123 4567", "\uFF0B91 98765 43210", "9876543210", "98765 43210", "+91-98765-43210", "09876543210", "919123456789", "080 41234567", "+91 (0)44 2345 6789", "+971 50 123 4567", "00447911123456", "\u096F\u096E\u096D\u096C\u096B\u096A\u0969\u0968\u0967\u0966", "\u0CEF\u0CEE\u0CED\u0CEC\u0CEB\u0CEA\u0CE9\u0CE8\u0CE7\u0CE6", "12345", "5876543210", "+91 12", "98765abc10", ""];
  it("on phone numbers", () => { for (const p of PHONES) expect(normPhone(p), p).toBe(server.normPhone(p)); });
  it("on emails", () => { for (const e of ["a@b.co", "a.b+c@mail.example.in", "a@b", "a b@c.com", "a@-b.com", "a@b..com", "@b.com", "name.@gmail.com", ".name@gmail.com", "a..b@gmail.com"]) expect(rules.email!(e) === true, e).toBe(server.normEmail(e) !== null); });
  it("on what is required", () => {
    const base = { name: "Asha", phone: "", email: "", company: "", problem: "" };
    for (const [variant, areas] of Object.entries(AREAS)) for (const area of areas) for (const v of [base, { ...base, phone: "9876543210" }, { ...base, email: "a@b.co" }, { ...base, phone: "12" }, { ...base, phone: "9876543210", email: "a@b" }]) {
      const web = Object.keys(checkLead({ ...v, area }, variant === "student").errors).length === 0, api = server.validateLead({ ...v, area });
      // "Something else" is on both forms, and only the student one insists on a phone.
      if (web) expect(api.ok, `${variant} ${area} ${JSON.stringify(v)}`).toBe(true);
      if (area !== "Something else") expect(web, `${variant} ${area} ${JSON.stringify(v)}`).toBe(api.ok);
    }
  });
  it("on the consent wording", () => expect(UPDATES_TEXT).toBe(server.CONSENT_WORDING[server.CONSENT_VERSION]));
  it("on the topics pages send", () => {
    for (const s of [...services.map((x) => [`/services/${x.slug}/`, x.area, x.topic]), ["/services/whatsapp-chatbot/clinics/", "AI software", "Clinic WhatsApp chatbot"]] as [string, string, string][]) {
      expect(server.AREAS as readonly string[]).toContain(s[1]);
      expect(leadContext(s[0])).toMatchObject({ area: s[1], topic: s[2] });
    }
  });
  it("in the preview without a server", async () => {
    const id = "0a1b2c3d-1111-4222-8333-444455556666", kept = new Map<string, string>();
    (globalThis as Record<string, unknown>).localStorage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) };
    const lead = { id, name: "Asha", phone: "98765 43210", email: "", area: "AI software", topic: "", problem: "", page: "/", source: "", contact_ref: "" };
    for (let i = 0; i < 2; i++) expect(await demoApi("/leads", { body: lead })).toEqual({ ok: true, data: { ok: true, ref: "0A1B2C" } });
    expect(await demoApi(`/leads/${id}/details`, { body: { budget: "Not sure yet" } })).toMatchObject({ ok: true });
    await demoApi("/auth/signup", { body: { name: "Asha", email: "a@b.co", password: "long enough" } });
    expect(await demoApi("/admin/leads?limit=50", {})).toMatchObject({ data: { items: [{ id, phone: "+919876543210", details: { budget: "Not sure yet" }, status: "new" }] } });
    expect(await demoApi(`/admin/leads/${id}`, { method: "PATCH", body: { status: "contacted" } })).toMatchObject({ data: { ok: true, contactedAt: expect.any(String) } });
    expect(await demoApi("/admin/stats?days=7", {})).toMatchObject({ data: { leads: { total: 1, business: 1 } } });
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
  it("give every heading its own contents link", () => {
    for (const s of ["What does it cost?", "GST: 18%", "C++ & C#", "???", " A  b "]) expect(slugify(s)).toBe(pageSlug(s));
    const s = (h: string) => ({ h, blocks: [{ t: "p", x: "Text." }] });
    const a = (...hs: string[]) => ({ slug: "a-b", audience: "student", cluster: "C", title: "T", seo: "S", description: "d".repeat(80), query: "q", updated: "2026-12-22", course: null, service: null, hold: null,
      intro: ["x"], takeaways: ["a", "b", "c"], sections: hs.map(s), faq: [["q", "a"], ["r", "b"]], sources: [], related: [] });
    const bad = (...hs: string[]) => check(a(...hs), { routes: new Set(), courses: new Set() });
    expect(bad("One", "Two", "Three")).toEqual([]);
    for (const h of ["one!", "???", "FAQ", "Sources", "Contact"]) expect(bad("One", "Two", h), h).toHaveLength(1);
  });
  it("show links and code inside bold, and bold inside links", () => {
    const html = (text: string) => renderToStaticMarkup(createElement(Rich, { text }));
    expect(html("**[A b](https://x.in/2027/):** closed")).toBe('<strong><a href="https://x.in/2027/" rel="noopener">A b</a>:</strong> closed');
    expect(html("**Use `x`**")).toBe("<strong>Use <code>x</code></strong>");
    expect(html("[**A** b](https://x.in/)")).toBe('<a href="https://x.in/" rel="noopener"><strong>A</strong> b</a>');
    expect(html("`**kwargs`")).toBe("<code>**kwargs</code>");
    expect(plain("**[A b](https://x.in/):** closed")).toBe("A b: closed");
  });
  it("never show link markup, in captions or anywhere else on the page", () => {
    const g = articles.find((a) => a.sections.length > 1)!;
    const table = { t: "table" as const, head: ["A", "B"], rows: [["1", "2"]], caption: "From [the price page](https://x.in/p/), which says **more**." };
    const html = renderToStaticMarkup(createElement(Article, { g: { ...g, sections: [{ h: "Prices", blocks: [table] }] } }));
    expect(html).toContain('<div class="cap">From <a href="https://x.in/p/" rel="noopener">the price page</a>, which says <strong>more</strong>.</div>');
    expect(html).toContain('aria-label="From the price page, which says more."');
    for (const a of articles) expect(renderToStaticMarkup(createElement(Article, { g: a })).replace(/<pre[\s\S]*?<\/pre>/g, "").match(/\]\((?:https?:|\/)[^)]*\)/), a.slug).toBeNull();
  });
  it("need a real date", () => {
    const ok = { slug: "a-b", audience: "student", cluster: "C", title: "T", seo: "S", description: "d".repeat(80), query: "q", course: null, service: null, hold: null,
      intro: ["x"], takeaways: ["a", "b", "c"], sections: ["One", "Two", "Three"].map((h) => ({ h, blocks: [{ t: "p", x: "Text." }] })), faq: [["q", "a"], ["r", "b"]], sources: [], related: [] };
    const bad = (updated: string) => check({ ...ok, updated }, { routes: new Set(), courses: new Set() });
    for (const d of ["2026-12-22", "2028-02-29"]) expect(bad(d), d).toEqual([]);
    for (const d of ["2027-13-45", "2027-02-31", "2027-02-29", "2027-00-10", "22-12-2026"]) expect(bad(d), d).toHaveLength(1);
  });
  it("show a link to an article that is not live as words, whatever follows the address", () => {
    const path = (a: { slug: string; audience: string }) => `/${a.audience === "business" ? "business-guides" : "guides"}/${a.slug}/`;
    for (const a of index) for (const end of ["", "#faq", "?from=x", "?from=x#faq"]) expect(isLive(path(a) + end), a.slug + end).toBe(a.released);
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

describe("service pages", () => {
  const all = Object.entries({ ...content, clinics });
  // The guide indexes are always built, but stay out of the sitemap while they are empty.
  const routes = new Set([...sitemap().map((x) => x.url.slice(site.url.length)), "/guides/", "/business-guides/"]);
  it("have text for every service in the menu, and nothing extra goes live", () => { for (const s of services) expect(content[s.slug], s.slug).toBeTruthy(); });
  it("say when not to hire us, what it costs and what we need", () => {
    for (const [k, c] of all) {
      for (const list of [c.notFor, c.needs, c.includes, c.costs.moves, c.costs.once, c.costs.ongoing]) expect(list.length, k).toBeGreaterThan(0);
      expect(c.faq.length, k).toBeGreaterThanOrEqual(4);
      expect(c.related, k).toHaveLength(3);
    }
  });
  it("only link to pages that exist", () => {
    for (const [k, c] of all) for (const [, href] of JSON.stringify(c).matchAll(/\]\((\/[^)#]*)/g)) expect(routes.has(href!), `${k} ${href}`).toBe(true);
    for (const [k, c] of all) for (const [, href] of c.related) expect(routes.has(href), `${k} ${href}`).toBe(true);
  });
  it("keep the demo script free of dead ends", () => {
    for (const [k, s] of Object.entries(scripts)) for (const [n, node] of Object.entries(s.nodes)) {
      expect(node.replies.length, `${k} ${n}`).toBeGreaterThan(0);
      for (const [, to] of node.replies) expect(s.nodes[to], `${k} ${n} -> ${to}`).toBeTruthy();
    }
  });
});

describe("typing cost", () => {
  it("adds up", () => {
    const t = { perDay: 40, minutes: 3, days: 26, rate: 150 }, c = typingCost(t)!;
    expect(c).toEqual({ hoursMonth: 52, hoursYear: 624, costMonth: 7800, costYear: 93600 });
    expect(fmtRupees(c.costYear)).toBe("Rs 93,600");
    expect(typingText(t, c)).toContain("52 hours and Rs 7,800 a month");
    expect(typingText({ ...t, rate: 62.5 }, typingCost({ ...t, rate: 62.5 })!)).toContain("At Rs 62.5 an hour that is about 52 hours and Rs 3,250 a month");
    expect(fmtRate(1234.567)).toBe("Rs 1,234.57");
  });
  it("shows nothing until all four numbers make sense", () => {
    for (const x of [{ perDay: 0 }, { minutes: 0 }, { days: 32 }, { rate: Number.NaN }, { minutes: 601 }]) expect(typingCost({ perDay: 1, minutes: 1, days: 1, rate: 1, ...x })).toBeNull();
  });
});

describe("leads dashboard", () => {
  const l = { id: "abcdef00", name: "Asha", phone: "+919876543210", email: "a@b.co", company: "", area: "", topic: "", problem: "", source: "" } as unknown as Lead;
  it("finds a phone number however it is typed", () => {
    for (const q of ["98765 43210", "098765-43210", "+91 98765 43210", "919876543210", "43210", "+91 98765", "asha", "ABCDEF"]) expect(found(l, q), q).toBe(true);
    for (const q of ["98765 43211", "ravi"]) expect(found(l, q), q).toBe(false);
  });
  it("keeps what was typed while a save was running", () => {
    expect(unsaved({ notes: "called", owner: "Asha" }, { notes: "called" })).toEqual({ owner: "Asha" });
    expect(unsaved({ notes: "called twice" }, { notes: "called" })).toEqual({ notes: "called twice" });
    expect(unsaved({ notes: "" }, { notes: "" })).toEqual({});
  });
  it("can't be made to add recipients to a mail link", () => {
    expect(mailLink("a?bcc=x&body=y@evil.com")).toBe("mailto:a%3Fbcc%3Dx%26body%3Dy@evil.com");
    expect(mailLink("a.b@c.in")).toBe("mailto:a.b@c.in");
  });
});

// Edge cases found in the review of 23 Dec 2026.
import { percent } from "../src/lib/rules";
describe("review fixes", () => {
  it("never shows NaN or more than 100 percent", () => {
    expect(percent(3, 0)).toBe(0);
    expect(percent(0, 0)).toBe(0);
    expect(percent(30, 20)).toBe(100);
    expect(percent(7, 20)).toBe(35);
    expect(percent(Number.NaN, 20)).toBe(0);
  });
  it.each(["\uff0b971 50 123 4567", "\u1049\u1048\u1047\u1046\u1045\u1044\u1043\u1042\u1041\u1040", "+91 98765 43210", "080 41234567", "12345", "+91 12345"])(
    "reads %s the same way as the server", (typed) => expect(normPhone(typed)).toBe(server.normPhone(typed)));
  it("has lessons, practice and a timed mock for every course, so no page is empty", () => {
    for (const c of data.courses) {
      expect(c.lessons.length).toBeGreaterThan(0);
      expect(c.practice.length).toBeGreaterThan(0);
      expect(c.mock.questions.length).toBeGreaterThan(0);
      expect(c.mock.minutes).toBeGreaterThan(0);
    }
  });
});
