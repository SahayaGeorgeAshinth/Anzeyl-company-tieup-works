import { describe, it, expect, beforeEach } from "vitest";
import { handle, ipGroup, indiaDay, errText, type Req, type Res, type Deps } from "../src/app.js";
import { memoryStore } from "../src/store.js";
import { hashPassword, verifyPassword, sha256 } from "../src/auth.js";
import answers from "../src/generated/answers.json" with { type: "json" };

const ORIGIN = "https://anzeylsolutions.in";
let deps: Deps & { sent: string[] };
let ipN = 0;
beforeEach(() => {
  const sent: string[] = [];
  deps = {
    store: memoryStore(),
    mailer: { async send(_to, subject) { sent.push(subject); } },
    config: { allowedOrigins: [ORIGIN], adminEmails: ["owner@anzeylsolutions.in"], leadTo: ["info@anzeylsolutions.in"], siteName: "Anzeyl", ipSalt: "salt" },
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
  it("blocks other origins and non-JSON", async () => {
    expect((await handle(req("POST", "/api/leads", goodLead, { origin: "https://evil.example" }), deps)).status).toBe(403);
    expect((await handle(req("POST", "/api/leads", goodLead, { "content-type": "text/plain" }), deps)).status).toBe(415);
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
  it("logs in with the right password only, and locks after 5 wrong tries", async () => {
    await handle(req("POST", "/api/auth/signup", signup), deps);
    expect((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "a-long-passphrase" }), deps)).status).toBe(200);
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "nope-nope-nope" }), deps)).status);
    expect(codes).toEqual([401, 401, 401, 401, 401, 429]);
    // Somebody else's wrong guesses don't lock the owner of the account out on another connection.
    expect((await handle({ ...req("POST", "/api/auth/login", { email: "arun@example.com", password: "a-long-passphrase" }), ip: "203.0.113.9" }, deps)).status).toBe(200);
  });
  it("gives the same answer to right and wrong guesses that slip past the first check together", async () => {
    await handle(req("POST", "/api/auth/signup", signup), deps);
    for (const password of ["a-long-passphrase", "wrong-wrong-wrong"]) {
      let reads = 0;
      deps.store.rateCount = async () => (reads++ < 3 ? 0 : 50); // the limit is reached while this one is being checked
      deps.store.rateHit = async () => 51;
      const r = await handle(req("POST", "/api/auth/login", { email: signup.email, password }), deps);
      expect([r.status, r.cookies]).toEqual([429, undefined]);
    }
  });
  it("logs out of the browser even when the database is down", async () => {
    const cookie = cookieOf(await handle(req("POST", "/api/auth/signup", signup), deps));
    deps.store.deleteSession = deps.store.getSession = async () => { throw new Error("db"); };
    const r = await handle(req("POST", "/api/auth/logout", {}, { cookie }), deps);
    expect(r.status).toBe(200);
    expect(r.cookies?.[0]).toMatch(/^__Host-anz_sess=;.*Max-Age=0$/);
  });
  it("counts a sign-up as done when only the session could not be saved", async () => {
    const put = deps.store.putSession;
    deps.store.putSession = async () => { throw new Error("db"); };
    const r = await handle(req("POST", "/api/auth/signup", signup), deps);
    expect([r.status, r.cookies]).toEqual([201, undefined]);
    deps.store.putSession = put;
    expect((await handle(req("POST", "/api/auth/login", { email: signup.email, password: signup.password }), deps)).status).toBe(200);
  });
  it("answers HEAD on the health check", async () => {
    expect((await handle({ ...req("HEAD", "/api/health"), headers: {} }, deps)).status).toBe(200);
  });
  it("does not count successful logins towards the limit", async () => {
    await handle(req("POST", "/api/auth/signup", signup), deps);
    for (let i = 0; i < 8; i++) expect((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "a-long-passphrase" }), deps)).status).toBe(200);
  });
  it("stops guessing one account from many connections after 50 wrong tries", async () => {
    for (let i = 0; i < 50; i++) await deps.store.rateHit(`login-em#${sha256("arun@example.com")}`, 900);
    expect((await handle(req("POST", "/api/auth/login", { email: "arun@example.com", password: "x" }), deps)).status).toBe(429);
  });
  it("lets a class of 30 sign up from one connection, and stops at 200 new accounts an hour", async () => {
    for (let i = 0; i < 30; i++) expect((await handle(req("POST", "/api/auth/signup", { ...signup, email: `s${i}@example.com` }), deps)).status).toBe(201);
    deps.store.rateCount = async (k) => (k.startsWith("signup-ok#") ? 200 : 0);
    expect((await handle(req("POST", "/api/auth/signup", { ...signup, email: "late@example.com" }), deps)).status).toBe(429);
  }, 20_000);
  it("treats a broken counter as allowed for sign-up and login", async () => {
    deps.store.rateHit = deps.store.rateCount = async () => { throw new Error("db"); };
    expect((await handle(req("POST", "/api/auth/signup", signup), deps)).status).toBe(201);
    expect((await handle(req("POST", "/api/auth/login", { email: signup.email, password: signup.password }), deps)).status).toBe(200);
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
    const r = await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all, seconds: 100, started: Date.now() - 100_000 }, { cookie }), deps);
    const data = JSON.parse(r.body);
    expect(data.score).toBe(key.questions.length);
    expect(data.review[0]).toHaveProperty("explain");
    const half = await handle(req("POST", `/api/mock/${slug}/submit`, { answers: { [key.questions[0]!.id]: 99 } }, { cookie }), deps);
    expect(JSON.parse(half.body).score).toBe(0);
    const prog = JSON.parse((await handle(req("GET", "/api/progress", undefined, { cookie }), deps)).body);
    expect(prog.attempts).toHaveLength(2);
  });
  it("counts an attempt once when it is sent again, and keeps totals past the newest 20", async () => {
    const cookie = await login();
    const [slug, key] = Object.entries(answers)[0]!;
    const all = Object.fromEntries(key.questions.map((q) => [q.id, q.answer]));
    const t0 = Date.now() - 3600_000;
    const send = (started: unknown, a: object) => handle(req("POST", `/api/mock/${slug}/submit`, { answers: a, started }, { cookie }), deps);
    const progress = async () => JSON.parse((await handle(req("GET", "/api/progress", undefined, { cookie }), deps)).body);
    expect(await progress()).toMatchObject({ attempts: [], taken: 0, best: 0 });
    await send(t0, all); await send(t0, all); // the reply to the first was lost
    expect(await progress()).toMatchObject({ taken: 1, best: 100, attempts: [{ at: new Date(t0).toISOString() }] });
    for (let i = 1; i <= 24; i++) await send(t0 + i * 1000, {});
    const p = await progress();
    expect([p.attempts.length, p.taken, p.best]).toEqual([20, 25, 100]); // the 100% is no longer among the newest 20
    expect(p.attempts[0].at).toBe(new Date(t0 + 24_000).toISOString());
  });
  it("uses the server's clock when the start time makes no sense", async () => {
    const [slug] = Object.entries(answers)[0]!;
    for (const [i, started] of [Date.now() + 9e7, 5, "x", 1.5, null].entries()) {
      const cookie = await login(`clock${i}@example.com`), before = Date.now();
      expect((await handle(req("POST", `/api/mock/${slug}/submit`, { answers: {}, started }, { cookie }), deps)).status).toBe(200);
      const p = JSON.parse((await handle(req("GET", "/api/progress", undefined, { cookie }), deps)).body);
      expect(Date.parse(p.attempts[0].at)).toBeGreaterThanOrEqual(before);
    }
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

describe("mock tests without an account", () => {
  const [slug, key] = Object.entries(answers)[0]!;
  const all = Object.fromEntries(key.questions.map((q) => [q.id, q.answer]));
  it("marks the test and says it was not saved", async () => {
    const d = JSON.parse((await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all }), deps)).body);
    expect(d).toMatchObject({ score: key.questions.length, total: key.questions.length, saved: false });
    expect(d.review).toHaveLength(key.questions.length);
  });
  it("saves the same answers once the student has an account", async () => {
    const cookie = cookieOf(await handle(req("POST", "/api/auth/signup", { name: "S", email: "s@example.com", password: "another-long-one", consent: true }), deps));
    expect(JSON.parse((await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all }, { cookie }), deps)).body).saved).toBe(true);
  });
  it("still marks the test when the database is down", async () => {
    deps.store.rateHit = deps.store.getSession = async () => { throw new Error("db"); };
    const r = await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all }, { cookie: "__Host-anz_sess=x" }), deps);
    expect(r.status).toBe(200);
    expect(JSON.parse(r.body).saved).toBe(false);
  });
  it("refuses bad answers, odd test names and floods", async () => {
    for (const a of [undefined, null, [], "x"]) expect((await handle(req("POST", `/api/mock/${slug}/submit`, { answers: a }), deps)).status).toBe(400);
    expect((await handle(req("POST", "/api/mock/constructor/submit", { answers: {} }), deps)).status).toBe(404);
    deps.store.rateHit = async () => 301;
    expect((await handle(req("POST", `/api/mock/${slug}/submit`, { answers: all }), deps)).status).toBe(429);
  });
});

describe("health", () => {
  it("reads the store", async () => {
    expect((await handle(req("GET", "/api/health"), deps)).status).toBe(200);
    deps.store.ping = async () => { throw new Error("db"); };
    expect((await handle(req("GET", "/api/health"), deps)).status).toBe(503);
  });
});

describe("connection keys", () => {
  it("groups IPv6 by /64 and leaves IPv4 alone", () => {
    expect(ipGroup("2001:db8:1:2:aaaa::1")).toBe(ipGroup("2001:0db8:0001:0002:ffff:1:2:3"));
    expect(ipGroup("2001:db8:1:2::1")).not.toBe(ipGroup("2001:db8:1:3::1"));
    expect(ipGroup("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(ipGroup("::1")).toBe("0:0:0:0::/64");
    expect(ipGroup("[2001:db8:1:2::1]")).toBe("2001:db8:1:2::/64");
    expect(ipGroup("::ffff:203.0.113.7")).toBe("203.0.113.7");
    expect(ipGroup("203.0.113.7")).toBe("203.0.113.7");
  });
  it("changes day at midnight in India", () => {
    expect(indiaDay(Date.parse("2026-12-22T18:29:00Z"))).toBe("2026-12-22");
    expect(indiaDay(Date.parse("2026-12-22T18:30:00Z"))).toBe("2026-12-23");
  });
  it("keeps addresses and numbers out of the logs", () => {
    expect(errText(new Error("Email address is not verified: priya@example.com, +919876543210"))).toBe("Error: Email address is not verified: [email], [number]");
  });
});

describe("owner dashboard", () => {
  it("refuses a freshly signed-up admin email until it has proved it owns the inbox", async () => {
    let text = "";
    deps.mailer = { async send(_to, _s, t) { text = t; } };
    const taker = cookieOf(await handle(req("POST", "/api/auth/signup", { name: "Not Nagoor", email: "owner@anzeylsolutions.in", password: "attacker-long-pass", consent: true }), deps));
    for (const [m, p, b] of [["GET", "/api/admin/leads"], ["GET", "/api/admin/stats"], ["PATCH", "/api/admin/leads/11111111-1111-4111-8111-111111111111", { status: "won" }]] as const)
      expect((await handle(req(m, p, b, { cookie: taker }), deps)).status).toBe(403);
    expect(JSON.parse((await handle(req("GET", "/api/me", undefined, { cookie: taker }), deps)).body).admin).toBe(false);
    // The real owner resets the password by email: they get in, and the other session ends.
    await handle(req("POST", "/api/auth/forgot", { email: "owner@anzeylsolutions.in" }), deps);
    const owner = cookieOf(await handle(req("POST", "/api/auth/reset", { token: text.match(/#t=([\w-]+)/)![1], password: "owner-long-pass" }), deps));
    expect(JSON.parse((await handle(req("GET", "/api/me", undefined, { cookie: owner }), deps)).body).admin).toBe(true);
    expect((await handle(req("GET", "/api/admin/leads", undefined, { cookie: owner }), deps)).status).toBe(200);
    expect((await handle(req("GET", "/api/admin/leads", undefined, { cookie: taker }), deps)).status).toBe(401);
  });
  it("lets only admins list and update leads", async () => {
    await handle(req("POST", "/api/leads", goodLead), deps);
    const student = cookieOf(await handle(req("POST", "/api/auth/signup", { name: "Not Owner", email: "x@example.com", password: "another-long-one", consent: true }), deps));
    expect((await handle(req("GET", "/api/admin/leads", undefined, { cookie: student }), deps)).status).toBe(403);
    const login = { email: "owner@anzeylsolutions.in", password: "owner-long-pass" };
    await handle(req("POST", "/api/auth/signup", { ...login, name: "Nagoor Meeran", consent: true }), deps);
    await deps.store.setPassword(login.email, (await deps.store.getUser(login.email))!.hash, 1); // as after a password reset
    const owner = cookieOf(await handle(req("POST", "/api/auth/login", login), deps));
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

  // Two orders of the same race: the change is saved while the old password is being checked, and a login starts
  // while the change is being saved. Neither may leave a session open.
  it.each(["getUser", "setPassword"] as const)("ends a login with the old password that overlaps the reset (%s)", async (step) => {
    await setup();
    await handle(req("POST", "/api/auth/forgot", { email: signup.email }), deps);
    const reset = () => handle(req("POST", "/api/auth/reset", { token: tokenOf(mails[0]!.text), password: "second long passphrase" }), deps);
    const login = () => handle(req("POST", "/api/auth/login", { email: signup.email, password: signup.password }), deps);
    const { getUser, setPassword } = deps.store;
    let old: Res, fresh: Res;
    if (step === "getUser") {
      deps.store.getUser = async (e) => { const u = await getUser(e); deps.store.getUser = getUser; fresh = await reset(); return u; };
      old = await login();
    } else {
      deps.store.setPassword = async (...a) => { old = await login(); return setPassword(...a); };
      fresh = await reset();
    }
    expect([old!.status, fresh!.status]).toEqual([200, 200]);
    expect((await handle(req("GET", "/api/me", undefined, { cookie: cookieOf(old!) }), deps)).status).toBe(401);
    expect((await handle(req("GET", "/api/me", undefined, { cookie: cookieOf(fresh!) }), deps)).status).toBe(200);
  });

  it("ends every other reset link once the password is changed", async () => {
    await setup();
    for (let i = 0; i < 2; i++) await handle(req("POST", "/api/auth/forgot", { email: signup.email }), deps);
    const [first, second] = mails.map((m) => tokenOf(m.text));
    expect((await handle(req("POST", "/api/auth/reset", { token: second, password: "second long passphrase" }), deps)).status).toBe(200);
    expect((await handle(req("POST", "/api/auth/reset", { token: first, password: "third long passphrase" }), deps)).status).toBe(400);
    // A link asked for after the change still works.
    await handle(req("POST", "/api/auth/forgot", { email: signup.email }), deps);
    expect((await handle(req("POST", "/api/auth/reset", { token: tokenOf(mails[2]!.text), password: "fourth long passphrase" }), deps)).status).toBe(200);
  });

  it("takes as long for an unknown email as for a known one", async () => {
    await setup();
    deps.config.forgotMs = 150;
    for (const email of [signup.email, "nobody@example.com"]) {
      const from = performance.now();
      await handle(req("POST", "/api/auth/forgot", { email }), deps);
      expect(performance.now() - from, email).toBeGreaterThan(140);
    }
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
