import { describe, it, expect, beforeEach } from "vitest";
import { handle, type Req, type Deps } from "../src/app.js";
import { memoryStore } from "../src/store.js";
import { hashPassword, verifyPassword } from "../src/auth.js";
import answers from "../src/generated/answers.json" with { type: "json" };

const ORIGIN = "https://anzeylsolutions.in";
let deps: Deps & { sent: string[] };
let ipN = 0;
beforeEach(() => {
  const sent: string[] = [];
  deps = {
    store: memoryStore(),
    mailer: { async send(_to, subject) { sent.push(subject); } },
    config: { allowedOrigins: [ORIGIN], adminEmails: ["owner@anzeylsolutions.in"], leadTo: "info@anzeylsolutions.in", siteName: "Anzeyl", ipSalt: "salt" },
    sent,
  };
  ipN++;
});
const req = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Req => ({
  method, path, query: {}, ip: `10.0.0.${ipN}`,
  headers: { origin: ORIGIN, "content-type": "application/json", ...headers },
  body: body === undefined ? undefined : JSON.stringify(body),
});
const cookieOf = (r: { cookies?: string[] }) => r.cookies?.[0]?.split(";")[0] ?? "";
const goodLead = { name: "Priya Sharma", phone: "98765 43210", area: "AI software", problem: "We type invoices by hand", page: "/" };

describe("leads", () => {
  it("saves a valid lead and emails the team", async () => {
    const r = await handle(req("POST", "/api/leads", goodLead), deps);
    expect(r.status).toBe(201);
    expect(deps.sent[0]).toContain("Priya Sharma");
  });
  it("normalises the phone number", async () => {
    await handle(req("POST", "/api/leads", { ...goodLead, phone: "+91-98765-43210" }), deps);
    const { items } = await deps.store.listLeads(10);
    expect(items[0]?.phone).toBe("+919876543210");
  });
  it("rejects bad input with field errors", async () => {
    const r = await handle(req("POST", "/api/leads", { name: "1234", phone: "12345" }), deps);
    expect(r.status).toBe(422);
    expect(Object.keys(JSON.parse(r.body).errors)).toEqual(expect.arrayContaining(["name", "phone"]));
  });
  it("accepts names in Indian scripts", async () => {
    expect((await handle(req("POST", "/api/leads", { ...goodLead, name: "பிரியா ராஜ்" }), deps)).status).toBe(201);
  });
  it("rejects an unknown area", async () => {
    const r = await handle(req("POST", "/api/leads", { ...goodLead, area: "Hacking" }), deps);
    expect(r.status).toBe(422);
  });
  it("quietly drops honeypot submissions", async () => {
    const r = await handle(req("POST", "/api/leads", { ...goodLead, website: "http://spam" }), deps);
    expect(r.status).toBe(201);
    expect((await deps.store.listLeads(10)).items).toHaveLength(0);
    expect(deps.sent).toHaveLength(0);
  });
  it("blocks other origins and non-JSON", async () => {
    expect((await handle(req("POST", "/api/leads", goodLead, { origin: "https://evil.example" }), deps)).status).toBe(403);
    expect((await handle(req("POST", "/api/leads", goodLead, { "content-type": "text/plain" }), deps)).status).toBe(415);
  });
  it("rate limits one visitor to 5 leads per 10 minutes", async () => {
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await handle(req("POST", "/api/leads", { ...goodLead, phone: `98765 4321${i}` }), deps)).status);
    expect(codes.slice(0, 5).every((c) => c === 201)).toBe(true);
    expect(codes[5]).toBe(429);
  });
  it("still saves the lead when email fails", async () => {
    deps.mailer = { async send() { throw new Error("ses down"); } };
    expect((await handle(req("POST", "/api/leads", goodLead), deps)).status).toBe(201);
    expect((await deps.store.listLeads(10)).items).toHaveLength(1);
  });
});

describe("accounts", () => {
  const signup = { name: "Arun Kumar", email: "Arun@Example.com", password: "a-long-passphrase", consent: true };
  it("hashes passwords with scrypt and verifies them", async () => {
    const h = await hashPassword("correct horse battery");
    expect(h.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery", h)).toBe(true);
    expect(await verifyPassword("wrong", h)).toBe(false);
    expect(await verifyPassword("anything", undefined)).toBe(false);
  });
  it("signs up, reads /me, logs out", async () => {
    const r = await handle(req("POST", "/api/auth/signup", signup), deps);
    expect(r.status).toBe(201);
    expect(r.cookies?.[0]).toMatch(/__Host-anz_sess=.+; Path=\/; HttpOnly; Secure; SameSite=Lax/);
    const cookie = cookieOf(r);
    const me = await handle(req("GET", "/api/me", undefined, { cookie }), deps);
    expect(JSON.parse(me.body)).toMatchObject({ email: "arun@example.com", admin: false });
    await handle(req("POST", "/api/auth/logout", {}, { cookie }), deps);
    expect((await handle(req("GET", "/api/me", undefined, { cookie }), deps)).status).toBe(401);
  });
  it("refuses weak passwords, missing consent and duplicates", async () => {
    expect((await handle(req("POST", "/api/auth/signup", { ...signup, password: "short" }), deps)).status).toBe(422);
    expect((await handle(req("POST", "/api/auth/signup", { ...signup, consent: false }), deps)).status).toBe(422);
    await handle(req("POST", "/api/auth/signup", signup), deps);
    expect((await handle(req("POST", "/api/auth/signup", signup), deps)).status).toBe(409);
  });
  it("logs in with the right password only, and locks after 5 tries", async () => {
    await handle(req("POST", "/api/auth/signup", signup), deps);
    expect((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "a-long-passphrase" }), deps)).status).toBe(200);
    const codes = [];
    for (let i = 0; i < 5; i++) codes.push((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "nope-nope-nope" }), deps)).status);
    expect(codes.slice(0, 4).every((c) => c === 401)).toBe(true);
    expect(codes[4]).toBe(429);
  });
  it("needs a session for protected routes", async () => {
    expect((await handle(req("GET", "/api/progress"), deps)).status).toBe(401);
    expect((await handle(req("GET", "/api/me", undefined, { cookie: "__Host-anz_sess=forged" }), deps)).status).toBe(401);
  });
});

describe("mock tests and practice", () => {
  const login = async (email = "student@example.com") => cookieOf(await handle(req("POST", "/api/auth/signup", { name: "Student One", email, password: "another-long-one", consent: true }), deps));
  it("scores on the server and returns a review", async () => {
    const cookie = await login();
    const [slug, key] = Object.entries(answers)[0]!;
    const all = Object.fromEntries(key.questions.map((q) => [q.id, q.answer]));
    const r = await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all, seconds: 100 }, { cookie }), deps);
    const data = JSON.parse(r.body);
    expect(data.score).toBe(key.questions.length);
    expect(data.review[0]).toHaveProperty("explain");
    const half = await handle(req("POST", `/api/mock/${slug}/submit`, { answers: { [key.questions[0]!.id]: 99 } }, { cookie }), deps);
    expect(JSON.parse(half.body).score).toBe(0);
    const prog = JSON.parse((await handle(req("GET", "/api/progress", undefined, { cookie }), deps)).body);
    expect(prog.attempts).toHaveLength(2);
  });
  it("rejects unknown tests and courses", async () => {
    const cookie = await login();
    expect((await handle(req("POST", "/api/mock/nope/submit", { answers: {} }, { cookie }), deps)).status).toBe(404);
    expect((await handle(req("POST", "/api/practice", { course: "nope", correct: true }, { cookie }), deps)).status).toBe(400);
  });
  it("counts practice answers", async () => {
    const cookie = await login();
    const course = Object.values(answers)[0]!.course;
    await handle(req("POST", "/api/practice", { course, correct: true }, { cookie }), deps);
    await handle(req("POST", "/api/practice", { course, correct: false }, { cookie }), deps);
    const prog = JSON.parse((await handle(req("GET", "/api/progress", undefined, { cookie }), deps)).body);
    expect(prog.practice[course]).toEqual({ answered: 2, correct: 1 });
  });
});

describe("owner dashboard", () => {
  it("lets only admins list and update leads", async () => {
    await handle(req("POST", "/api/leads", goodLead), deps);
    const student = cookieOf(await handle(req("POST", "/api/auth/signup", { name: "Not Owner", email: "x@example.com", password: "another-long-one", consent: true }), deps));
    expect((await handle(req("GET", "/api/admin/leads", undefined, { cookie: student }), deps)).status).toBe(403);
    const owner = cookieOf(await handle(req("POST", "/api/auth/signup", { name: "Nagoor Meeran", email: "owner@anzeylsolutions.in", password: "owner-long-pass", consent: true }), deps));
    const list = JSON.parse((await handle(req("GET", "/api/admin/leads", undefined, { cookie: owner }), deps)).body);
    expect(list.items).toHaveLength(1);
    const id = list.items[0].id;
    expect((await handle(req("PATCH", `/api/admin/leads/${id}`, { status: "contacted" }, { cookie: owner }), deps)).status).toBe(200);
    expect((await handle(req("PATCH", `/api/admin/leads/${id}`, { status: "deleted" }, { cookie: owner }), deps)).status).toBe(422);
  });
});

describe("password reset", () => {
  const signup = { name: "Meera Iyer", email: "meera@example.com", password: "first long passphrase", consent: true };
  const mails: { to: string; text: string }[] = [];
  const setup = async () => {
    mails.length = 0;
    deps.mailer = { async send(to, _s, text) { mails.push({ to, text }); } };
    return cookieOf(await handle(req("POST", "/api/auth/signup", signup), deps));
  };
  const tokenOf = (text: string) => text.match(/reset-password\/#t=([\w-]+)/)?.[1] ?? "";

  it("emails a one-time link with the site address, and answers the same for unknown emails", async () => {
    await setup();
    const known = await handle(req("POST", "/api/auth/forgot", { email: "MEERA@example.com" }), deps);
    const unknown = await handle(req("POST", "/api/auth/forgot", { email: "nobody@example.com" }), deps);
    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(unknown.body).toBe(known.body);
    expect(mails).toHaveLength(1);
    expect(mails[0]!.to).toBe("meera@example.com");
    expect(mails[0]!.text).toContain(`${ORIGIN}/reset-password/#t=`);
  });

  it("sets the new password, logs in, works once, and ends older sessions", async () => {
    const old = await setup();
    await handle(req("POST", "/api/auth/forgot", { email: signup.email }), deps);
    const token = tokenOf(mails[0]!.text);
    expect((await handle(req("POST", "/api/auth/reset", { token, password: "short" }), deps)).status).toBe(422);
    const r = await handle(req("POST", "/api/auth/reset", { token, password: "second long passphrase" }), deps);
    expect(r.status).toBe(200);
    const fresh = cookieOf(r);
    expect((await handle(req("GET", "/api/me", undefined, { cookie: fresh }), deps)).status).toBe(200);
    expect((await handle(req("GET", "/api/me", undefined, { cookie: old }), deps)).status).toBe(401);
    expect((await handle(req("POST", "/api/auth/reset", { token, password: "third long passphrase" }), deps)).status).toBe(400);
    expect((await handle(req("POST", "/api/auth/login", { email: signup.email, password: signup.password }), deps)).status).toBe(401);
    expect((await handle(req("POST", "/api/auth/login", { email: signup.email, password: "second long passphrase" }), deps)).status).toBe(200);
  });

  it("refuses unknown and expired links", async () => {
    await setup();
    expect((await handle(req("POST", "/api/auth/reset", { token: "not-a-real-token", password: "second long passphrase" }), deps)).status).toBe(400);
    await deps.store.putReset("x", signup.email, Date.now() - 1);
    expect((await deps.store.takeReset("x"))?.email).toBe(signup.email);
    expect(await deps.store.takeReset("x")).toBeNull();
  });

  it("limits reset emails per address", async () => {
    await setup();
    for (let i = 0; i < 5; i++) await handle(req("POST", "/api/auth/forgot", { email: signup.email }), deps);
    expect(mails).toHaveLength(3);
  });
});

describe("lead email", () => {
  it("links to the leads dashboard on the live site", async () => {
    const texts: string[] = [];
    deps.mailer = { async send(_to, _s, text) { texts.push(text); } };
    await handle(req("POST", "/api/leads", goodLead), deps);
    expect(texts[0]).toContain(`${ORIGIN}/admin/`);
  });
});
