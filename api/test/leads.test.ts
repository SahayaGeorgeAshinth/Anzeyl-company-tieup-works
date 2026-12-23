import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { handle, type Req, type Deps } from "../src/app.js";
import { memoryStore } from "../src/store.js";

const ORIGIN = "https://example.test";
const ID = "3f2a9c1e-5b7d-4e8f-9a0b-1c2d3e4f5a6b";
type Mail = { to: string; subject: string; text: string; replyTo?: string };
let deps: Deps, mails: Mail[], logs: { msg: string; extra?: object }[];
beforeEach(() => {
  mails = []; logs = [];
  deps = {
    store: memoryStore(),
    mailer: { async send(to, subject, text, replyTo) { mails.push({ to, subject, text, replyTo }); } },
    config: { allowedOrigins: [ORIGIN], adminEmails: ["owner@example.test"], leadTo: ["team@example.test"], siteName: "Anzeyl", ipSalt: "salt" },
    log: (msg, extra) => { logs.push({ msg, extra }); },
  };
});
afterEach(() => { vi.useRealTimers(); });
const call = async (method: string, path: string, body?: unknown, o: Partial<Req> & { cookie?: string } = {}) => {
  const r = await handle({ method, path, query: o.query ?? {}, ip: o.ip ?? "203.0.113.5", headers: { origin: ORIGIN, "content-type": "application/json", cookie: o.cookie }, body: body === undefined ? undefined : JSON.stringify(body) }, deps);
  return { status: r.status, data: JSON.parse(r.body), cookies: r.cookies };
};
const lead = { name: "Priya Sharma", phone: "98765 43210", area: "AI software", topic: "WhatsApp chatbot", problem: "Many calls", page: "/services/whatsapp-chatbot/", source: "www.google.com" };
const phone = (i: number) => `98765${String(i).padStart(5, "0")}`;
const all = async () => (await deps.store.listLeads(200)).items;
const down = async (): Promise<never> => { throw new Error("database down"); };
const breakStore = () => { for (const k of Object.keys(deps.store) as (keyof typeof deps.store)[]) (deps.store as unknown as Record<string, unknown>)[k] = down; };
const breakMail = () => { deps.mailer = { async send() { throw new Error("mail down"); } }; };
const adminCookie = async () => {
  const login = { email: "owner@example.test", password: "owner-long-pass" };
  await call("POST", "/api/auth/signup", { ...login, name: "Owner", consent: true });
  await deps.store.setPassword(login.email, (await deps.store.getUser(login.email))!.hash, 1); // as after a password reset
  const r = await call("POST", "/api/auth/login", login);
  return r.cookies![0]!.split(";")[0]!;
};

describe("saving an enquiry", () => {
  it("returns a reference made from the id and stores topic and consent", async () => {
    const r = await call("POST", "/api/leads", { ...lead, id: ID.toUpperCase(), consentUpdates: true });
    expect([r.status, r.data]).toEqual([201, { ok: true, ref: "3F2A9C" }]);
    expect((await all())[0]).toMatchObject({ id: ID, topic: "WhatsApp chatbot", phone: "+919876543210", consentUpdates: true, consentVersion: "v1", consentAt: expect.any(String), details: {} });
  });
  it("stores no consent time when the box was not ticked", async () => {
    await call("POST", "/api/leads", lead);
    const [l] = await all();
    expect(l!.consentUpdates).toBe(false);
    expect(l).not.toHaveProperty("consentAt");
  });
  it("makes its own id when the given one is not a UUID", async () => {
    for (const id of ["abc", 5, null, "../../x", ID + "0"]) expect((await call("POST", "/api/leads", { ...lead, id, phone: phone(Math.floor(Math.random() * 99999)) })).data.ref).toMatch(/^[0-9A-F]{6}$/);
    expect(new Set((await all()).map((l) => l.id)).size).toBe(5);
  });
  it("keeps one lead and sends one email when the same id comes twice, in turn or at once", async () => {
    const twice = [await call("POST", "/api/leads", { ...lead, id: ID }), await call("POST", "/api/leads", { ...lead, id: ID })];
    expect(twice.map((r) => [r.status, r.data.ref])).toEqual([[201, "3F2A9C"], [201, "3F2A9C"]]);
    const id = ID.replace("3f", "4f");
    const get = deps.store.getLead; deps.store.getLead = async () => null; // both pass the first look
    const once = await Promise.all([1, 2].map(() => call("POST", "/api/leads", { ...lead, phone: phone(1), id })));
    deps.store.getLead = get;
    expect(once.map((r) => r.status)).toEqual([201, 201]);
    expect(await all()).toHaveLength(2);
    expect(mails).toHaveLength(2);
  });
  it("accepts 50 phones from one connection, all unflagged and all emailed", async () => {
    for (let i = 0; i < 50; i++) expect((await call("POST", "/api/leads", { ...lead, phone: phone(i) })).status).toBe(201);
    expect((await all()).filter((l) => l.flagged)).toHaveLength(0);
    expect(mails).toHaveLength(50);
  });
  it("saves the 61st as volume without an email, and stops only after 300 requests", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-12-22T06:00:00Z"), toFake: ["Date"] });
    const codes = [];
    for (let i = 0; i < 301; i++) codes.push((await call("POST", "/api/leads", i < 61 ? { ...lead, phone: phone(i) } : { name: "" })).status);
    expect(codes.slice(0, 61).every((c) => c === 201)).toBe(true);
    expect(codes.slice(61, 300).every((c) => c === 422)).toBe(true);
    expect(codes[300]).toBe(429);
    expect((await all()).filter((l) => l.flagged === "volume")).toHaveLength(1);
    expect(mails).toHaveLength(60);
    expect(logs).toContainEqual({ msg: "limited", extra: { limit: "lead-ip" } });
  });
  it("saves the 4th enquiry from one phone in an hour as a repeat", async () => {
    for (let i = 0; i < 4; i++) expect((await call("POST", "/api/leads", lead, { ip: `203.0.113.${i}` })).status).toBe(201);
    expect((await all()).map((l) => l.flagged).filter(Boolean)).toEqual(["repeat"]);
    expect(mails).toHaveLength(3);
  });
  it("saves honeypot hits as spam, without an email, with the same answer", async () => {
    const r = await call("POST", "/api/leads", { ...lead, id: ID, contact_ref: "http://spam" });
    expect([r.status, r.data]).toEqual([201, { ok: true, ref: "3F2A9C" }]);
    expect((await all())[0]!.flagged).toBe("spam");
    expect(mails).toHaveLength(0);
    await call("POST", "/api/leads", { ...lead, contact_ref: "" });
    expect(mails).toHaveLength(1);
  });
});

describe("never losing an enquiry", () => {
  it("emails it marked NOT SAVED when the database is down", async () => {
    breakStore();
    const r = await call("POST", "/api/leads", { ...lead, id: ID, email: "priya@example.com" });
    expect([r.status, r.data.ref]).toEqual([201, "3F2A9C"]);
    expect(mails).toHaveLength(1);
    expect(mails[0]!.subject).toBe("NOT SAVED: copy this enquiry. [BUSINESS] WhatsApp chatbot: Priya Sharma, 98765 43210");
    for (const t of ["Priya Sharma", "+919876543210", "priya@example.com", "Many calls", "WhatsApp chatbot"]) expect(mails[0]!.text).toContain(t);
    expect(JSON.stringify(logs)).not.toMatch(/Priya|98765/);
  });
  it("still saves and alerts when only the counters are broken", async () => {
    deps.store.rateHit = deps.store.rateCount = deps.store.addCount = down;
    expect((await call("POST", "/api/leads", lead)).status).toBe(201);
    expect(await all()).toHaveLength(1);
    expect(mails[0]!.subject).not.toContain("NOT SAVED");
  });
  it("saves it when the mail is down, after a second try", async () => {
    let tries = 0;
    deps.mailer = { async send() { tries++; throw new Error("mail down for team@example.test"); } };
    expect((await call("POST", "/api/leads", lead)).status).toBe(201);
    expect(await all()).toHaveLength(1);
    expect(tries).toBe(2);
    expect(logs).toContainEqual({ msg: "lead.mail_failed", extra: { err: "Error: mail down for [email]" } });
  });
  it("returns an error only when both fail", async () => {
    breakStore(); breakMail();
    const r = await call("POST", "/api/leads", lead);
    expect(r.status).toBe(503);
    expect(r.data.error).toContain("WhatsApp");
  });
  it("emails a busy connection's enquiry when it could not be saved, but never spam", async () => {
    deps.store.rateHit = async () => 100;
    deps.store.putLead = down;
    expect((await call("POST", "/api/leads", lead)).status).toBe(201);
    expect(mails).toHaveLength(1);
    // A filled hidden field gets the same answer as a person, even now, so bots learn nothing (review, 23 Dec 2026).
    expect((await call("POST", "/api/leads", { ...lead, contact_ref: "x" })).status).toBe(201);
    expect(mails).toHaveLength(1);
  });
});

describe("alert emails", () => {
  it("puts the kind and topic in the subject and tap links at the top", async () => {
    await call("POST", "/api/leads", { ...lead, email: "priya@example.com" });
    await call("POST", "/api/leads", { ...lead, area: "An internship", topic: "AI intern" });
    await call("POST", "/api/leads", { ...lead, phone: "", email: "ravi@example.com", topic: "" });
    await call("POST", "/api/leads", { ...lead, phone: "+91 44 2345 6789" });
    expect(mails.map((m) => m.subject)).toEqual([
      "[BUSINESS] WhatsApp chatbot: Priya Sharma, 98765 43210", "[STUDENT] Internship (AI intern): Priya Sharma, 98765 43210",
      "[BUSINESS] AI software: Priya Sharma, ravi@example.com", "[BUSINESS] WhatsApp chatbot: Priya Sharma, +914423456789",
    ]);
    expect(mails[0]!.text.split("\n").slice(0, 2)).toEqual(["Call: tel:+919876543210", "WhatsApp (if they use it on this number): https://wa.me/919876543210"]);
    expect(mails[0]!.replyTo).toBe("priya@example.com");
    expect(mails[2]!.text).not.toMatch(/tel:|wa\.me|\n\n\n/);
    expect(mails[3]!.text).not.toContain("wa.me");
  });
  it("retries without Reply-To, and one bad inbox does not block the others", async () => {
    deps.config.leadTo = ["a@example.test", "b@example.test"];
    deps.mailer = { async send(to, subject, text, replyTo) { if (to === "a@example.test" || replyTo) throw new Error("refused"); mails.push({ to, subject, text, replyTo }); } };
    await call("POST", "/api/leads", { ...lead, email: "priya@example.com" });
    expect(mails.map((m) => [m.to, m.replyTo])).toEqual([["b@example.test", undefined]]);
    expect(logs.filter((l) => l.msg === "lead.mail_failed")).toHaveLength(1);
  });
  it("sends student alerts to their own inbox when one is set", async () => {
    deps.config.leadToStudents = ["students@example.test"];
    await call("POST", "/api/leads", { ...lead, area: "A course" });
    await call("POST", "/api/leads", lead);
    expect(mails.map((m) => m.to)).toEqual(["students@example.test", "team@example.test"]);
  });
});

describe("confirmation email", () => {
  const withEmail = { ...lead, email: "priya@example.com", topic: "Buy pills", problem: "Click evil.example" };
  it("is off by default", async () => { await call("POST", "/api/leads", withEmail); expect(mails).toHaveLength(1); });
  it("goes once a day and repeats nothing the visitor typed", async () => {
    deps.config.confirmEmails = true;
    await call("POST", "/api/leads", { ...withEmail, id: ID });
    await call("POST", "/api/leads", withEmail);
    const sent = mails.filter((m) => m.to === "priya@example.com");
    expect(sent).toHaveLength(1);
    expect(sent[0]!.subject).toContain("3F2A9C");
    expect(sent[0]!.text).toContain(`${ORIGIN}/contact/`);
    expect(sent[0]!.subject + sent[0]!.text).not.toMatch(/Priya|pills|evil|98765/);
  });
  it("is not sent for flagged leads, unsaved leads or when the daily limit can't be checked", async () => {
    deps.config.confirmEmails = true;
    await call("POST", "/api/leads", { ...withEmail, contact_ref: "x" });
    const put = deps.store.putLead; deps.store.putLead = down;
    await call("POST", "/api/leads", withEmail);
    deps.store.putLead = put; deps.store.rateHit = down;
    await call("POST", "/api/leads", withEmail);
    expect(mails.filter((m) => m.to === "priya@example.com")).toHaveLength(0);
  });
  it("never affects the enquiry when it fails", async () => {
    deps.config.confirmEmails = true;
    deps.mailer = { async send(to) { if (to === "priya@example.com") throw new Error("no"); } };
    expect((await call("POST", "/api/leads", withEmail)).status).toBe(201);
  });
});

describe("optional questions", () => {
  const url = `/api/leads/${ID}/details`;
  beforeEach(async () => { await call("POST", "/api/leads", { ...lead, id: ID }); });
  it("saves answers without a login, and keeps the first answer to each", async () => {
    expect(await call("POST", url, { budget: "Not sure yet" })).toMatchObject({ status: 200, data: { ok: true } });
    expect((await call("POST", url, { budget: "Above Rs 5 lakh", city: "Mysuru" })).status).toBe(200);
    expect((await all())[0]!.details).toEqual({ budget: "Not sure yet", city: "Mysuru" });
  });
  it("closes after 30 minutes and never says whether an id exists", async () => {
    const unknown = await call("POST", "/api/leads/11111111-1111-4111-8111-111111111111/details", { city: "Hubli" });
    vi.useFakeTimers({ now: Date.now() + 31 * 60_000, toFake: ["Date"] });
    const late = await call("POST", url, { city: "Hubli" });
    expect(late.status).toBe(410);
    expect([unknown.status, unknown.data]).toEqual([late.status, late.data]);
  });
  it("refuses wrong options, empty bodies, other methods and floods", async () => {
    expect((await call("POST", url, { year: "9th year" })).status).toBe(422);
    expect((await call("POST", url, {})).status).toBe(422);
    expect((await call("POST", url, [])).status).toBe(400);
    expect((await call("GET", url)).status).toBe(404);
    expect((await call("POST", "/api/leads/nope/details", { city: "Hubli" })).status).toBe(404);
    deps.store.rateHit = async () => 301;
    expect((await call("POST", url, { city: "Hubli" })).status).toBe(429);
  });
});

describe("counting and stats", () => {
  const tap = (b: object) => call("POST", "/api/events", { type: "call", page: "/contact/", source: "direct", ...b });
  it("adds up taps and leads by day for owners only", async () => {
    const cookie = await adminCookie();
    vi.useFakeTimers({ now: Date.now() - 10 * 864e5, toFake: ["Date"] });
    await tap({});
    vi.useRealTimers();
    expect((await tap({})).status).toBe(202);
    await tap({}); await tap({ type: "whatsapp", page: "/", source: "www.google.com" });
    await call("POST", "/api/leads", lead);
    await call("POST", "/api/leads", { ...lead, area: "A course", source: "" });
    await call("POST", "/api/leads", { ...lead, contact_ref: "x" });
    const week = await call("GET", "/api/admin/stats", undefined, { cookie, query: { days: "7" } });
    expect(week.data).toEqual({
      leads: { total: 3, business: 1, student: 1, flagged: 1, bySource: { google: 1, direct: 1 } },
      events: [{ type: "call", page: "/contact/", source: "direct", count: 2 }, { type: "whatsapp", page: "/", source: "google", count: 1 }],
    });
    expect((await call("GET", "/api/admin/stats", undefined, { cookie, query: { days: "30" } })).data.events[0].count).toBe(3);
    for (const days of ["0", "365", "abc", "-7"]) expect((await call("GET", "/api/admin/stats", undefined, { cookie, query: { days } })).status).toBe(422);
    expect((await call("GET", "/api/admin/stats")).status).toBe(401);
  });
  it("refuses unknown types and pages, and never fails a visitor when the store does", async () => {
    expect((await tap({ type: "purchase" })).status).toBe(422);
    expect((await tap({ page: "/made-up/" })).status).toBe(422);
    expect((await call("POST", "/api/events", "x")).status).toBe(400);
    breakStore();
    expect((await tap({})).status).toBe(202);
  });
  it("stops invented addresses from starting endless counters", async () => {
    const hit = deps.store.rateHit; deps.store.rateHit = async (k, s) => (k === "event-new" ? 2001 : hit(k, s));
    await tap({ page: "/guides/junk-1/" }); await tap({ page: "/guides/junk-2/" });
    const cookie = await adminCookie();
    expect((await call("GET", "/api/admin/stats", undefined, { cookie })).data.events).toEqual([{ type: "call", page: "/other/", source: "direct", count: 2 }]);
  });
});

describe("working a lead", () => {
  it("saves owner, notes and follow-up, and sets contactedAt once", async () => {
    await call("POST", "/api/leads", { ...lead, id: ID });
    const cookie = await adminCookie(), url = `/api/admin/leads/${ID}`;
    const patch = (b: unknown) => call("PATCH", url, b, { cookie });
    expect((await patch({ owner: "Afsal", notes: "Call back\nafter 5", nextFollowUp: "2027-01-04" })).status).toBe(200);
    expect((await all())[0]).toMatchObject({ status: "new", owner: "Afsal", notes: "Call back\nafter 5", nextFollowUp: "2027-01-04" });
    expect((await all())[0]!.contactedAt).toBeUndefined();
    const first = (await patch({ status: "contacted" })).data.contactedAt;
    expect(first).toEqual(expect.any(String));
    await patch({ status: "new" });
    vi.useFakeTimers({ now: Date.now() + 60_000, toFake: ["Date"] });
    expect((await patch({ status: "won", nextFollowUp: "" })).data.contactedAt).toBe(first);
    for (const b of [{}, { status: "x" }, { notes: "n".repeat(1001) }, { nextFollowUp: "2027-13-01" }]) expect((await patch(b)).status).toBe(422);
    expect((await patch([])).status).toBe(400);
    expect((await call("PATCH", "/api/admin/leads/11111111-1111-4111-8111-111111111111", { status: "won" }, { cookie })).status).toBe(404);
  });
  it("copes with any limit and cursor", async () => {
    for (let i = 0; i < 3; i++) await call("POST", "/api/leads", { ...lead, phone: phone(i) });
    const cookie = await adminCookie();
    const page = (query: Record<string, string>) => call("GET", "/api/admin/leads", undefined, { cookie, query });
    for (const limit of ["-5", "0", "abc", "1.5", "99999"]) expect((await page({ limit })).status).toBe(200);
    const one = await page({ limit: "2" });
    const two = await page({ limit: "2", cursor: one.data.cursor });
    expect(new Set([...one.data.items, ...two.data.items].map((l: { id: string }) => l.id)).size).toBe(3);
    expect(two.data.cursor).toBeUndefined();
  });
});
