import { randomUUID, createHash } from "node:crypto";
import answersJson from "./generated/answers.json" with { type: "json" };
import { validateLead, validateDetails, validateLeadPatch, validateEvent, validateSignup, validatePassword, validId, normEmail, clean, isStudent, sourceGroup, CONSENT_VERSION } from "./validate.js";
import { hashPassword, verifyPassword, newToken, sha256, SESSION_COOKIE, SESSION_DAYS } from "./auth.js";
import { alertEmail, confirmationEmail, leadRef } from "./leadMail.js";
import type { Store, Lead, LeadFlag, User } from "./store.js";

type AnswerKey = Record<string, { course: string; title: string; minutes: number; questions: { id: string; answer: number; explain: string; count: number }[] }>;
const ANSWERS = answersJson as AnswerKey;
const COURSES = new Set(Object.values(ANSWERS).map((m) => m.course));

export interface Req { method: string; path: string; headers: Record<string, string | undefined>; body: string | undefined; ip: string; query: Record<string, string | undefined> }
export interface Res { status: number; headers: Record<string, string>; cookies?: string[]; body: string }
export interface Mailer { send(to: string, subject: string, text: string, replyTo?: string): Promise<void> }
export interface Config {
  allowedOrigins: string[]; adminEmails: string[]; siteName: string; ipSalt: string;
  /** Inboxes that get enquiry alerts. */ leadTo: string[];
  /** Separate inboxes for student enquiries, so they don't bury business ones. Defaults to leadTo. */ leadToStudents?: string[];
  /** Public site address for links in emails; defaults to the first allowed origin. */ siteUrl?: string;
  /** Send a confirmation to people who gave an email. Off until SES production access is approved. */ confirmEmails?: boolean;
  /** Shortest time a "forgot password" answer takes, in ms, so an email being sent can't be told from no account. */ forgotMs?: number;
  /** Shown in the confirmation email when set. */ contactPhone?: string; contactEmail?: string;
}
export interface Deps { store: Store; mailer: Mailer; config: Config; log?: (msg: string, extra?: object) => void }

const json = (status: number, data: unknown, cookies?: string[]): Res => ({
  status, cookies,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  body: JSON.stringify(data),
});

// Limits are per connection and generous on purpose: a whole class or office can share one address.
const LIMIT = { leadIp: 300, leadValid: 60, leadRepeat: 3, signupIp: 300, signupOk: 200, loginIp: 300, loginPair: 5, loginEmail: 50, detailsIp: 300, eventsIp: 1200, guestMock: 300, newCounters: 2000 };
const DETAILS_MS = 30 * 60_000;

/** One key per connection. An IPv6 home or phone gets a whole /64, so the last half says nothing. */
export function ipGroup(raw: string): string {
  const ip = raw.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  const v4 = ip.match(/^(?:.*:)?(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) return v4[1]!;
  if (!ip.includes(":")) return ip;
  const [head = "", tail] = ip.split("::"), h = head ? head.split(":") : [], t = tail ? tail.split(":") : [];
  const all = tail === undefined ? h : [...h, ...Array<string>(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  return all.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
/** Days are counted in India time, like the team's working day. */
export const indiaDay = (ms: number) => new Date(ms + 5.5 * 3600_000).toISOString().slice(0, 10);
// Mail and database errors can quote an address or number, which must not end up in the logs.
export const errText = (e: unknown) => String(e).replace(/[^\s@<>"',;]+@[^\s@<>"',;]+/g, "[email]").replace(/\+?\d{8,}/g, "[number]").slice(0, 300);

const parseCookies = (h?: string) => Object.fromEntries((h ?? "").split(";").map((c) => c.trim().split("=")).filter((p) => p.length >= 2).map(([k, ...v]) => [k!, v.join("=")]));
const sessionCookie = (token: string, maxAge: number) => `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function parseBody(req: Req): Record<string, unknown> | null {
  if (!req.body || req.body.length > 16_000) return null;
  try { const v = JSON.parse(req.body); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
}

export async function handle(req: Req, deps: Deps): Promise<Res> {
  const { store, config } = deps;
  const log = deps.log ?? (() => {});
  const siteUrl = (config.siteUrl || config.allowedOrigins[0] || "").replace(/\/$/, "");
  const RESET_MIN = 30;
  const ipKey = createHash("sha256").update(config.ipSalt + ipGroup(req.ip)).digest("base64url").slice(0, 22);
  const method = req.method.toUpperCase();
  const path = req.path.replace(/\/+$/, "") || "/";

  const tooMany = (limit: string) => { log("limited", { limit }); return json(429, { error: "Too many requests. Please wait a few minutes and try again." }); };

  // For work that must never stop a visitor (limits and counting): an error is logged and the fallback used. After the
  // first failure the rest is skipped, so a hanging database can't use up the time needed to email an enquiry.
  let storeDown = false;
  const soft = async <T>(what: string, fallback: T, run: () => Promise<T>): Promise<T> => {
    if (storeDown) return fallback;
    try { return await run(); } catch (e) { storeDown = true; log("store.soft_failed", { what, err: errText(e) }); return fallback; }
  };
  const hit = (key: string, sec: number) => soft("rateHit", 0, () => store.rateHit(key, sec));
  const count = (key: string, sec: number) => soft("rateCount", 0, () => store.rateCount(key, sec));
  const today = () => indiaDay(Date.now());
  /** Sends to each address on its own, so one bad inbox can't block the others. Retries once without Reply-To. */
  const mail = async (what: string, to: string[], m: { subject: string; text: string }, replyTo?: string) => {
    const sent = await Promise.all(to.map(async (a) => {
      try { await deps.mailer.send(a, m.subject, m.text, replyTo); return true; } catch { /* second try below */ }
      try { await deps.mailer.send(a, m.subject, m.text); return true; } catch (e) { log(`${what}.mail_failed`, { err: errText(e) }); return false; }
    }));
    if (!to.length) log(`${what}.mail_failed`, { err: "no address set" });
    return sent.some(Boolean);
  };

  if ((method === "GET" || method === "HEAD") && path === "/api/health") {
    try { await store.ping(); return json(200, { ok: true }); } catch (e) { log("health.failed", { err: errText(e) }); return json(503, { ok: false }); }
  }

  // State-changing requests must come from our own site as JSON (blocks CSRF from other origins).
  // HEAD changes nothing either, but only the health check answers it.
  if (method === "HEAD") return json(404, { error: "Not found." });
  if (method !== "GET") {
    const origin = req.headers["origin"];
    if (!origin || !config.allowedOrigins.includes(origin)) return json(403, { error: "Forbidden" });
    if (!(req.headers["content-type"] ?? "").startsWith("application/json")) return json(415, { error: "Send JSON." });
  }

  const session = async () => {
    const token = parseCookies(req.headers["cookie"])[SESSION_COOKIE];
    if (!token || token.length > 100) return null;
    const s = await store.getSession(sha256(token));
    if (!s || s.expiresAt < Date.now()) return null;
    // Sessions from before a password reset stop working (createdAt = expiresAt - session length).
    const u = await store.getUser(s.email);
    if (!u || (u.pwAt && s.expiresAt - SESSION_DAYS * 864e5 <= u.pwAt)) return null;
    return { email: s.email, hash: sha256(token), user: u };
  };
  // Sign-up doesn't prove who owns an email, so a listed address is not enough: pwAt is only set by finishing an
  // emailed reset link. Owners sign up, then use "Forgot password" once.
  const isAdmin = (u: User) => config.adminEmails.includes(u.email) && !!u.pwAt;

  /** For just after an account or password is saved. If only the session fails, that is still a success: they log in by hand. */
  const openSession = async (email: string, expiresAt: number) => {
    const token = newToken();
    try { await store.putSession(sha256(token), email, expiresAt); } catch (e) { log("session.save_failed", { err: errText(e) }); return undefined; }
    return [sessionCookie(token, SESSION_DAYS * 86400)];
  };

  // ---- Leads (public) ----
  if (method === "POST" && path === "/api/leads") {
    if ((await hit(`lead-ip#${ipKey}`, 600)) > LIMIT.leadIp) return tooMany("lead-ip");
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const v = validateLead(body);
    if (!v.ok) return json(422, { errors: v.errors });
    // The browser makes the id, so sending again after a lost reply finds the first copy instead of making a second.
    const given = validId(body.id), id = given ?? randomUUID();
    const done = json(201, { ok: true, ref: leadRef(id) });
    if (given && (await soft("getLead", null, () => store.getLead(given)))) return done;

    // Nothing valid is thrown away. Doubtful ones are saved for the team to check, without an alert.
    const [valid, same] = await Promise.all([hit(`lead-ok#${ipKey}`, 600), hit(`lead-ph#${sha256(v.value.phone || v.value.email)}`, 3600)]);
    // Honeypot: a hidden field real people never see. The answer is the same, so bots learn nothing.
    const trap = body.contact_ref !== undefined && body.contact_ref !== null && body.contact_ref !== "";
    const flagged: LeadFlag | undefined = trap ? "spam" : valid > LIMIT.leadValid ? "volume" : same > LIMIT.leadRepeat ? "repeat" : undefined;
    const createdAt = new Date().toISOString();
    const lead: Lead = {
      id, createdAt, status: "new", ...v.value, details: {}, ...(flagged && { flagged }),
      ...(v.value.consentUpdates && { consentVersion: CONSENT_VERSION, consentAt: createdAt }),
    };
    let saved = false;
    try {
      if (!(await store.putLead(lead))) return done; // the same id arrived twice at once
      saved = true;
      log("lead.saved", { id, area: lead.area, flagged });
    } catch (e) { storeDown = true; log("lead.save_failed", { id, err: errText(e) }); }

    const student = isStudent(lead.area);
    let mailed = false;
    // If the save failed the email is the only copy, so it goes out even for a busy connection or a repeat.
    if (!flagged || (!saved && flagged !== "spam"))
      mailed = await mail("lead", (student && config.leadToStudents?.length ? config.leadToStudents : config.leadTo), alertEmail(lead, siteUrl, saved), lead.email || undefined);
    // A filled hidden field never gets a different answer, even when the database is down, so bots learn nothing.
    if (!saved && trap) return done;
    if (!saved && !mailed) { log("lead.lost", { id }); return json(503, { error: "We couldn't save your enquiry. Please call or WhatsApp us instead." }); }

    if (saved) {
      const type = flagged ? "lead:flagged" : student ? "lead:student" : "lead:business";
      await soft("addCount", false, () => store.addCount(today(), { type, page: "", source: sourceGroup(lead.source) }, true));
    }
    // One confirmation per address a day. If that can't be checked, don't send: the address may not be theirs.
    if (config.confirmEmails && saved && !flagged && lead.email && (await soft("confirm", 99, () => store.rateHit(`confirm#${sha256(lead.email)}`, 86400))) <= 1)
      await mail("confirm", [lead.email], confirmationEmail(lead, { siteName: config.siteName, siteUrl, phone: config.contactPhone, email: config.contactEmail }), config.contactEmail);
    return done;
  }

  // Optional questions, answered just after sending. The id is the visitor's own random one, so no login is needed.
  const details = path.match(/^\/api\/leads\/([0-9a-f-]{36})\/details$/);
  if (method === "POST" && details) {
    if ((await hit(`details-ip#${ipKey}`, 600)) > LIMIT.detailsIp) return tooMany("details-ip");
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const v = validateDetails(body);
    if (!v.ok) return json(422, { errors: v.errors });
    // Same answer for unknown and too old. Not 404, which CloudFront swaps for the HTML "not found" page.
    return (await store.addLeadDetails(details[1]!, v.value, new Date(Date.now() - DETAILS_MS).toISOString())) ? json(200, { ok: true }) : json(410, { error: "This enquiry can't be changed any more." });
  }

  // ---- Counting taps (public): daily totals only, nothing about the visitor ----
  if (method === "POST" && path === "/api/events") {
    if ((await hit(`event-ip#${ipKey}`, 600)) > LIMIT.eventsIp) return tooMany("event-ip");
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const v = validateEvent(body);
    if (!v.ok) return json(422, { errors: v.errors });
    const day = today();
    await soft("addCount", false, async () => {
      if (await store.addCount(day, v.value, false)) return true;
      // Page addresses can be invented, so only so many new counters may start in a day.
      const full = (await store.rateHit("event-new", 86400)) > LIMIT.newCounters;
      return store.addCount(day, full ? { ...v.value, page: "/other/" } : v.value, true);
    });
    return json(202, { ok: true });
  }

  // ---- Auth ----
  if (method === "POST" && path === "/api/auth/signup") {
    if ((await hit(`signup#${ipKey}`, 3600)) > LIMIT.signupIp) return tooMany("signup-ip");
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const v = validateSignup(body);
    if (!v.ok) return json(422, { errors: v.errors });
    if ((await count(`signup-ok#${ipKey}`, 3600)) >= LIMIT.signupOk) return tooMany("signup-ok");
    const created = await store.createUser({ email: v.value.email, name: v.value.name, phone: v.value.phone, hash: await hashPassword(v.value.password), createdAt: new Date().toISOString() });
    if (!created) return json(409, { errors: { email: "An account with this email already exists. Try logging in." } });
    await hit(`signup-ok#${ipKey}`, 3600);
    log("user.signup", {});
    return json(201, { name: v.value.name }, await openSession(v.value.email, Date.now() + SESSION_DAYS * 864e5));
  }

  if (method === "POST" && path === "/api/auth/login") {
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const email = normEmail(clean(body.email, 254)) ?? "";
    // Only wrong passwords count, so a class can log in together and nobody is locked out by logging in often.
    // The counters are read before the slow password check.
    const em = sha256(email), fails: [string, number][] = [[`login-ip#${ipKey}`, LIMIT.loginIp], [`login-pair#${em}#${ipKey}`, LIMIT.loginPair], [`login-em#${em}`, LIMIT.loginEmail]];
    const soFar = await Promise.all(fails.map(([k]) => count(k, 900)));
    if (fails.some(([, max], i) => soFar[i]! >= max)) return tooMany("login");
    const user = email ? await store.getUser(email) : null;
    const ok = await verifyPassword(typeof body.password === "string" ? body.password.slice(0, 128) : "", user?.hash);
    // Guesses sent all at once pass the check above together, so the counters are read again after the slow part. A right
    // and a wrong password then get the same answer, or the difference would give the right one away.
    const after = await Promise.all(fails.map(([k]) => (user && ok ? count(k, 900) : hit(k, 900))));
    if (fails.some(([, max], i) => (user && ok ? after[i]! >= max : after[i]! > max))) return tooMany("login");
    if (!user || !ok) return json(401, { error: "That email and password don't match." });
    const token = newToken();
    await store.putSession(sha256(token), user.email, Date.now() + SESSION_DAYS * 864e5);
    return json(200, { name: user.name }, [sessionCookie(token, SESSION_DAYS * 86400)]);
  }

  // Forgot password: always the same answer, so it can't be used to find out who has an account.
  if (method === "POST" && path === "/api/auth/forgot") {
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    if ((await hit(`forgot-ip#${ipKey}`, 3600)) > 60) return tooMany("forgot-ip");
    const email = normEmail(clean(body.email, 254));
    if (!email) return json(422, { errors: { email: "Please enter a valid email address." } });
    const even = new Promise((r) => setTimeout(r, config.forgotMs ?? 0));
    const sent = async () => { await even; return json(200, { ok: true }); };
    if ((await hit(`forgot-em#${sha256(email)}`, 3600)) > 3) return sent();
    const user = await store.getUser(email);
    if (!user) return sent();
    const token = newToken();
    await store.putReset(sha256(token), email, Date.now() + RESET_MIN * 60_000);
    // Greet by name only when it looks like one, so a sign-up name can't carry a link to somebody else's inbox.
    const first = user.name.split(" ")[0] ?? "";
    await mail("reset", [email], { subject: `Reset your ${config.siteName} password`, text: [
      /^[\p{L}\p{M}'\u2019\u200c\u200d-]+$/u.test(first) ? `Hi ${first},` : "Hi,", "",
      `Someone asked to reset the password for your ${config.siteName} account. To choose a new one, open this link within ${RESET_MIN} minutes:`, "",
      `${siteUrl}/reset-password/#t=${token}`, "",
      "If this wasn't you, ignore this email. Your password stays the same.",
    ].join("\n") });
    log("reset.requested", {});
    return sent();
  }

  if (method === "POST" && path === "/api/auth/reset") {
    if ((await hit(`reset-ip#${ipKey}`, 900)) > 60) return tooMany("reset-ip");
    const body = parseBody(req);
    const token = typeof body?.token === "string" ? body.token : "";
    if (!body || !token || token.length > 100) return json(400, { error: "This reset link isn't valid. Ask for a new one." });
    const pe = validatePassword(body.password);
    if (pe) return json(422, { errors: { password: pe } });
    const r = await store.takeReset(sha256(token));
    // A link sent before the last password change is dead too, so an older email can't undo it.
    const before = r && (await store.getUser(r.email));
    if (!r || r.expiresAt < Date.now() || (before?.pwAt && r.expiresAt - RESET_MIN * 60_000 <= before.pwAt)) return json(400, { error: "This reset link has expired or was already used. Ask for a new one." });
    const now = Date.now();
    if (!(await store.setPassword(r.email, await hashPassword(body.password as string), now))) return json(400, { error: "This reset link isn't valid. Ask for a new one." });
    log("reset.done", {});
    return json(200, { name: before?.name ?? "" }, await openSession(r.email, now + 1 + SESSION_DAYS * 864e5)); // created just after pwAt
  }

  if (method === "POST" && path === "/api/auth/logout") {
    // The cookie goes even when the database is down, so nobody stays logged in on a shared computer.
    const token = parseCookies(req.headers["cookie"])[SESSION_COOKIE];
    if (token && token.length <= 100) await soft("deleteSession", undefined, () => store.deleteSession(sha256(token)));
    return json(200, { ok: true }, [sessionCookie("", 0)]);
  }

  // ---- Mock tests: anyone can take one; the score is saved only with an account ----
  const mock = path.match(/^\/api\/mock\/([a-z0-9-]{1,60})\/submit$/);
  if (method === "POST" && mock) {
    const slug = mock[1]!, key = Object.hasOwn(ANSWERS, slug) ? ANSWERS[slug] : undefined;
    if (!key) return json(404, { error: "Unknown test." });
    // Marking needs no database, so a database problem costs the save and not the result.
    const s = await soft("session", null, session);
    if (s ? (await hit(`mock#${sha256(s.email)}`, 3600)) > 30 : (await hit(`mock-ip#${ipKey}`, 600)) > LIMIT.guestMock) return tooMany("mock");
    const body = parseBody(req);
    const given = body?.answers;
    if (!given || typeof given !== "object" || Array.isArray(given)) return json(400, { error: "Bad request." });
    const seconds = Math.round(Math.max(0, Math.min(Number(body?.seconds) || 0, key.minutes * 60 + 120)));
    const review = key.questions.map((q) => {
      const a = (given as Record<string, unknown>)[q.id];
      const chosen = Number.isInteger(a) && (a as number) >= 0 && (a as number) < q.count ? (a as number) : null;
      return { id: q.id, chosen, answer: q.answer, correct: chosen === q.answer, explain: q.explain };
    });
    const score = review.filter((r) => r.correct).length, total = review.length;
    // An attempt is known by its start time, so sending it again after a lost reply doesn't count it twice.
    const now = Date.now(), began = body?.started;
    const at = new Date(Number.isInteger(began) && (began as number) <= now && (began as number) > now - 7 * 864e5 ? (began as number) : now).toISOString();
    const saved = !!s && await soft("putAttempt", false, async () => { await store.putAttempt(s.email, { slug, course: key.course, at, score, total, seconds }); return true; });
    return json(200, { score, total, review, saved });
  }

  // ---- Everything below needs a session ----
  // Unknown addresses are "not found" whether or not you're logged in.
  if (!/^\/api\/(me|progress|practice|admin\/stats|admin\/leads(\/[0-9a-f-]{36})?)$/.test(path)) return json(404, { error: "Not found." });
  const s = await session();
  if (!s) return json(401, { error: "Please log in." });

  if (method === "GET" && path === "/api/me") return json(200, { name: s.user.name, email: s.user.email, admin: isAdmin(s.user) });

  if (method === "GET" && path === "/api/progress") return json(200, await store.getProgress(s.email));

  if (method === "POST" && path === "/api/practice") {
    const body = parseBody(req);
    const course = clean(body?.course, 60);
    if (!body || !COURSES.has(course) || typeof body.correct !== "boolean") return json(400, { error: "Bad request." });
    if ((await hit(`practice#${sha256(s.email)}`, 60)) > 60) return tooMany("practice");
    await store.addPractice(s.email, course, body.correct);
    return json(200, { ok: true });
  }

  // ---- Owner dashboard ----
  if (path.startsWith("/api/admin/")) {
    if (!isAdmin(s.user)) return json(403, { error: "Forbidden" });
    if (method === "GET" && path === "/api/admin/leads") {
      const limit = Math.min(Math.max(Math.trunc(Number(req.query.limit)) || 50, 1), 200);
      return json(200, await store.listLeads(limit, req.query.cursor?.slice(0, 2000)));
    }
    const m = path.match(/^\/api\/admin\/leads\/([0-9a-f-]{36})$/);
    if (method === "PATCH" && m) {
      const body = parseBody(req);
      if (!body) return json(400, { error: "Bad request." });
      const v = validateLeadPatch(body);
      if (!v.ok) return json(422, { errors: v.errors });
      const lead = await store.updateLead(m[1]!, v.value, new Date().toISOString());
      return lead ? json(200, { ok: true, contactedAt: lead.contactedAt }) : json(404, { error: "Not found." });
    }
    if (method === "GET" && path === "/api/admin/stats") {
      const days = req.query.days ?? "7";
      if (days !== "7" && days !== "30") return json(422, { errors: { days: "Use 7 or 30." } });
      const leads = { total: 0, business: 0, student: 0, flagged: 0, bySource: {} as Record<string, number> };
      const events = new Map<string, { type: string; page: string; source: string; count: number }>();
      for (const c of await store.listCounts(Array.from({ length: Number(days) }, (_, i) => indiaDay(Date.now() - i * 864e5)))) {
        const kind = c.type.startsWith("lead:") ? (c.type.slice(5) as "business" | "student" | "flagged") : null;
        if (kind) {
          leads[kind] += c.count; leads.total += c.count;
          if (kind !== "flagged") leads.bySource[c.source] = (leads.bySource[c.source] ?? 0) + c.count;
          continue;
        }
        const k = `${c.type}#${c.page}#${c.source}`, e = events.get(k);
        if (e) e.count += c.count; else events.set(k, { type: c.type, page: c.page, source: c.source, count: c.count });
      }
      return json(200, { leads, events: [...events.values()].sort((a, b) => b.count - a.count) });
    }
  }

  return json(404, { error: "Not found." });
}
