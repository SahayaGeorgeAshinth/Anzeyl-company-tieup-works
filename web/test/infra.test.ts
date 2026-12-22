import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { schedule } from "../../scripts/articles.mjs";

const root = path.join(__dirname, "../..");

// The function CloudFront runs on every page request, with the domain filled in as Terraform does it.
type Req = { uri: string; headers: Record<string, { value: string }>; querystring: Record<string, { value: string; multiValue?: { value: string }[] }> };
type Res = { uri?: string; statusCode?: number; headers: { location?: { value: string } } };
const code = readFileSync(path.join(root, "infra/functions/rewrite.js"), "utf8").replace("${domain}", "site.test");
const handler = new Function(`${code};return handler`)() as (e: { request: Req }) => Res;
const ask = (uri: string, querystring: Req["querystring"] = {}, host = "site.test") => handler({ request: { uri, headers: { host: { value: host } }, querystring } });
const to = (...a: Parameters<typeof ask>) => { const r = ask(...a); return r.statusCode === 301 ? r.headers.location!.value : undefined; };

describe("CloudFront addresses", () => {
  it("serve folders and files", () => {
    expect(ask("/").uri).toBe("/index.html");
    expect(ask("/services/").uri).toBe("/services/index.html");
    expect(ask("/_next/static/a.js").uri).toBe("/_next/static/a.js");
  });
  it("redirect once and keep campaign tags", () => {
    expect(to("/contact")).toBe("https://site.test/contact/");
    expect(to("/contact", { utm_source: { value: "google" }, t: { value: "a%20b", multiValue: [{ value: "a%20b" }, { value: "c" }] } }, "www.site.test")).toBe("https://site.test/contact/?utm_source=google&t=a%20b&t=c");
  });
  it("never redirect to another site", () => {
    for (const u of ["//evil.example/x", "/\\evil.example/x", "///evil.example"]) expect(to(u)).toMatch(/^https:\/\/site\.test\/evil\.example/);
  });
  it("leave no other template mark for Terraform to trip on", () => expect(code).not.toMatch(/[$%]\{/));
});

describe("article dates", () => {
  const list = (hold: string | null) => ["a", "b", "c", "d"].map((slug) => ({ slug, hold: slug === "a" ? hold : null, updated: "2026-12-22", intro: [], takeaways: [], sections: [], faq: [] }));
  const rel = { launchDate: "2027-01-10", initial: 1, perWeek: 1, order: ["a", "b", "c", "d"] };
  it("don't move when another article's hold is cleared", () => {
    const dates = (h: string | null) => schedule(list(h), rel, "2027-01-17", false).slice(1).map((x) => [x.slug, x.published, x.released]);
    expect(dates("lawyer")).toEqual(dates(null));
    expect(dates(null)[0]).toEqual(["b", "2027-01-17", true]);
  });
});

describe("launch check", () => {
  const env = { PATH: process.env.PATH, NEXT_PUBLIC_SITE_URL: "https://real-site.in", NEXT_PUBLIC_PHONE: "+919876543210", NEXT_PUBLIC_WHATSAPP: "919876543210", NEXT_PUBLIC_EMAIL: "info@real-site.in" };
  const run = (args: string[], over: Record<string, string> = {}) => {
    try { execFileSync(process.execPath, [path.join(root, "scripts/check-launch.mjs"), ...args], { env: { ...env, ...over } as unknown as NodeJS.ProcessEnv, stdio: "pipe" }); return ""; }
    catch (e) { return String((e as { stderr: Buffer }).stderr); }
  };
  it("wants real settings", () => {
    expect(run(["--settings"])).toBe("");
    for (const [k, v] of [["NEXT_PUBLIC_SITE_URL", ""], ["NEXT_PUBLIC_SITE_URL", "https://www.real-site.in"], ["NEXT_PUBLIC_SITE_URL", "http://localhost:4173"], ["NEXT_PUBLIC_PHONE", "+910000000000"],
      ["NEXT_PUBLIC_WHATSAPP", "+919876543210"], ["NEXT_PUBLIC_EMAIL", "info@example.com"], ["NEXT_PUBLIC_DEMO", "1"], ["RELEASE_ALL", "1"], ["HOSTINGER_MODE", "ftp"]] as const)
      expect(run(["--settings"], { [k]: v }), `${k}=${v}`).toMatch(/Not ready to go live/);
  });
  it("passes a finished site and stops an unfinished one", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "launch-"));
    const put = (f: string, s: string) => { mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); writeFileSync(path.join(dir, f), s); };
    const today = new Date().toISOString().slice(0, 10);
    const page = (body = "<h1>Hi</h1>", canonical = "https://real-site.in/") => `<html><head><title>T</title><meta name="description" content="${"d".repeat(80)}"/><link rel="canonical" href="${canonical}"/><meta property="og:image" content="https://real-site.in/og.png"/></head><body>${body}</body></html>`;
    try {
      cpSync(path.join(root, "web/src/lib/waRates.ts"), path.join(dir, "web/src/lib/waRates.ts"));
      put("web/src/lib/waRates.ts", readFileSync(path.join(dir, "web/src/lib/waRates.ts"), "utf8").replace(/checkedOn: "[^"]*"/, `checkedOn: "${today}"`));
      put("content/facts.json", '{"a":{"value":"x","confirmed":true},"b":{"value":null,"confirmed":false}}');
      put("content/courses.json", '{"courses":[]}');
      put("content/release.json", `{"launchDate":"${today}","initial":20,"perWeek":3,"order":[]}`);
      put("web/out/sitemap.xml", "<loc>https://real-site.in/</loc>");
      put("web/out/index.html", page());
      const all = () => run(["--root", dir]);
      expect(all()).toBe("");
      put("web/out/about/index.html", page("<p>An offer ends when its time passes.</p><h1>Hi</h1>", "https://real-site.in/about/"));
      expect(all()).toMatch(/1 problem\.\n- A page Google may list is not in the sitemap:\n {4}\/about\//);
      rmSync(path.join(dir, "web/out/about"), { recursive: true });
      put("content/facts.json", '{"a":{"value":"x","confirmed":false},"b":{"value":null,"requiredForLaunch":true}}');
      put("content/courses.json", '{"_note":"SAMPLE CONTENT","courses":[]}');
      put("content/release.json", '{"launchDate":null,"initial":20,"perWeek":3,"order":["ghost"]}');
      put("web/out/index.html", page('<h1>A</h1><h1>B</h1><p data-placeholder="">Hurry, only 3 seats left</p>', "https://old-site.in/"));
      const r = all();
      for (const m of ["not confirmed", "have no value", "SAMPLE CONTENT", "set launchDate", "ghost", "exactly one main heading", "data-placeholder", "Pressure wording", "canonical address is not on SITE_URL"]) expect(r).toContain(m);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
