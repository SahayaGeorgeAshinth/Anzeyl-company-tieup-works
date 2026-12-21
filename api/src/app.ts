import { randomUUID, createHash } from "node:crypto";
import answersJson from "./generated/answers.json" with { type: "json" };
import { validateLead, validateSignup, validatePassword, normEmail, clean } from "./validate.js";
import { hashPassword, verifyPassword, newToken, sha256, SESSION_COOKIE, SESSION_DAYS } from "./auth.js";
import type { Store, LeadStatus, Lead } from "./store.js";

type AnswerKey = Record<string, { course: string; title: string; minutes: number; questions: { id: string; answer: number; explain: string; count: number }[] }>;
const ANSWERS = answersJson as AnswerKey;
const COURSES = new Set(Object.values(ANSWERS).map((m) => m.course));

export interface Req { method: string; path: string; headers: Record<string, string | undefined>; body: string | undefined; ip: string; query: Record<string, string | undefined> }
export interface Res { status: number; headers: Record<string, string>; cookies?: string[]; body: string }
export interface Mailer { send(to: string, subject: string, text: string, replyTo?: string): Promise<void> }
export interface Config { allowedOrigins: string[]; adminEmails: string[]; leadTo: string; siteName: string; ipSalt: string; /** Public site address for links in emails; defaults to the first allowed origin. */ siteUrl?: string }
export interface Deps { store: Store; mailer: Mailer; config: Config; log?: (msg: string, extra?: object) => void }

const json = (status: number, data: unknown, cookies?: string[]): Res => ({
  status, cookies,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  body: JSON.stringify(data),
});
const tooMany = () => json(429, { error: "Too many requests. Please wait a few minutes and try again." });

const parseCookies = (h?: string) => Object.fromEntries((h ?? "").split(";").map((c) => c.trim().split("=")).filter((p) => p.length >= 2).map(([k, ...v]) => [k!, v.join("=")]));
const sessionCookie = (token: string, maxAge: number) => `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

function parseBody(req: Req): Record<string, unknown> | null {
  if (!req.body || req.body.length > 8_000) return null;
  try { const v = JSON.parse(req.body); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
}

export async function handle(req: Req, deps: Deps): Promise<Res> {
  const { store, config } = deps;
  const log = deps.log ?? (() => {});
  const siteUrl = (config.siteUrl || config.allowedOrigins[0] || "").replace(/\/$/, "");
  const RESET_MIN = 30;
  const ipKey = createHash("sha256").update(config.ipSalt + req.ip).digest("base64url").slice(0, 22);
  const method = req.method.toUpperCase();
  const path = req.path.replace(/\/+$/, "") || "/";

  if (method === "GET" && path === "/api/health") return json(200, { ok: true });

  // State-changing requests must come from our own site as JSON (blocks CSRF from other origins).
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
  const isAdmin = (email: string) => config.adminEmails.includes(email);

  // ---- Leads (public) ----
  if (method === "POST" && path === "/api/leads") {
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    // Honeypot: a hidden field real people never see. Pretend success so bots learn nothing.
    if (typeof body.website === "string" && body.website.length > 0) return json(201, { ok: true });
    if ((await store.rateHit(`lead-ip#${ipKey}`, 600)) > 5) return tooMany();
    const v = validateLead(body);
    if (!v.ok) return json(422, { errors: v.errors });
    if ((await store.rateHit(`lead-ph#${sha256(v.value.phone)}`, 3600)) > 3) return tooMany();
    const lead: Lead = { id: randomUUID(), createdAt: new Date().toISOString(), status: "new", ...v.value };
    await store.putLead(lead);
    log("lead.saved", { id: lead.id, area: lead.area });
    try {
      await deps.mailer.send(
        config.leadTo,
        `New enquiry: ${lead.name} (${lead.area})`,
        [`Name: ${lead.name}`, `Phone: ${lead.phone}`, lead.email && `Email: ${lead.email}`, lead.company && `Company: ${lead.company}`, `Interested in: ${lead.area}`, lead.problem && `Problem: ${lead.problem}`, `Page: ${lead.page}`, lead.source && `Source: ${lead.source}`, `Received: ${lead.createdAt}`, "", `Open the leads dashboard: ${siteUrl}/admin/`].filter(Boolean).join("\n"),
        lead.email || undefined,
      );
    } catch (e) { log("lead.mail_failed", { id: lead.id, err: String(e) }); } // the lead is already saved
    return json(201, { ok: true });
  }

  // ---- Auth ----
  if (method === "POST" && path === "/api/auth/signup") {
    if ((await store.rateHit(`signup#${ipKey}`, 3600)) > 5) return tooMany();
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const v = validateSignup(body);
    if (!v.ok) return json(422, { errors: v.errors });
    const created = await store.createUser({ email: v.value.email, name: v.value.name, phone: v.value.phone, hash: await hashPassword(v.value.password), createdAt: new Date().toISOString() });
    if (!created) return json(409, { errors: { email: "An account with this email already exists. Try logging in." } });
    const token = newToken();
    await store.putSession(sha256(token), v.value.email, Date.now() + SESSION_DAYS * 864e5);
    log("user.signup", {});
    return json(201, { name: v.value.name }, [sessionCookie(token, SESSION_DAYS * 86400)]);
  }

  if (method === "POST" && path === "/api/auth/login") {
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    const email = normEmail(clean(body.email, 254)) ?? "";
    if ((await store.rateHit(`login-ip#${ipKey}`, 900)) > 20) return tooMany();
    if (email && (await store.rateHit(`login-em#${sha256(email)}`, 900)) > 5) return tooMany();
    const user = email ? await store.getUser(email) : null;
    const ok = await verifyPassword(typeof body.password === "string" ? body.password.slice(0, 128) : "", user?.hash);
    if (!user || !ok) return json(401, { error: "That email and password don't match." });
    const token = newToken();
    await store.putSession(sha256(token), user.email, Date.now() + SESSION_DAYS * 864e5);
    return json(200, { name: user.name }, [sessionCookie(token, SESSION_DAYS * 86400)]);
  }

  // Forgot password: always the same answer, so it can't be used to find out who has an account.
  if (method === "POST" && path === "/api/auth/forgot") {
    const body = parseBody(req);
    if (!body) return json(400, { error: "Bad request." });
    if ((await store.rateHit(`forgot-ip#${ipKey}`, 3600)) > 10) return tooMany();
    const email = normEmail(clean(body.email, 254));
    if (!email) return json(422, { errors: { email: "Please enter a valid email address." } });
    const sent = json(200, { ok: true });
    if ((await store.rateHit(`forgot-em#${sha256(email)}`, 3600)) > 3) return sent;
    const user = await store.getUser(email);
    if (!user) return sent;
    const token = newToken();
    await store.putReset(sha256(token), email, Date.now() + RESET_MIN * 60_000);
    try {
      await deps.mailer.send(email, `Reset your ${config.siteName} password`, [
        `Hi ${user.name.split(" ")[0]},`, "",
        `Someone asked to reset the password for your ${config.siteName} account. To choose a new one, open this link within ${RESET_MIN} minutes:`, "",
        `${siteUrl}/reset-password/#t=${token}`, "",
        "If this wasn't you, ignore this email. Your password stays the same.",
      ].join("\n"));
    } catch (e) { log("reset.mail_failed", { err: String(e) }); }
    log("reset.requested", {});
    return sent;
  }

  if (method === "POST" && path === "/api/auth/reset") {
    if ((await store.rateHit(`reset-ip#${ipKey}`, 900)) > 20) return tooMany();
    const body = parseBody(req);
    const token = typeof body?.token === "string" ? body.token : "";
    if (!body || !token || token.length > 100) return json(400, { error: "This reset link isn't valid. Ask for a new one." });
    const pe = validatePassword(body.password);
    if (pe) return json(422, { errors: { password: pe } });
    const r = await store.takeReset(sha256(token));
    if (!r || r.expiresAt < Date.now()) return json(400, { error: "This reset link has expired or was already used. Ask for a new one." });
    const now = Date.now();
    if (!(await store.setPassword(r.email, await hashPassword(body.password as string), now))) return json(400, { error: "This reset link isn't valid. Ask for a new one." });
    const user = await store.getUser(r.email);
    const t = newToken();
    await store.putSession(sha256(t), r.email, now + 1 + SESSION_DAYS * 864e5); // created just after pwAt
    log("reset.done", {});
    return json(200, { name: user?.name ?? "" }, [sessionCookie(t, SESSION_DAYS * 86400)]);
  }

  if (method === "POST" && path === "/api/auth/logout") {
    const s = await session();
    if (s) await store.deleteSession(s.hash);
    return json(200, { ok: true }, [sessionCookie("", 0)]);
  }

  // ---- Everything below needs a session ----
  // Unknown addresses are "not found" whether or not you're logged in.
  if (!/^\/api\/(me|progress|practice|mock\/[a-z0-9-]{1,60}\/submit|admin\/leads(\/[0-9a-f-]{36})?)$/.test(path)) return json(404, { error: "Not found." });
  const s = await session();
  if (!s) return json(401, { error: "Please log in." });

  if (method === "GET" && path === "/api/me") return json(200, { name: s.user.name, email: s.user.email, admin: isAdmin(s.user.email) });

  if (method === "GET" && path === "/api/progress") return json(200, await store.getProgress(s.email));

  if (method === "POST" && path === "/api/practice") {
    const body = parseBody(req);
    const course = clean(body?.course, 60);
    if (!body || !COURSES.has(course) || typeof body.correct !== "boolean") return json(400, { error: "Bad request." });
    if ((await store.rateHit(`practice#${sha256(s.email)}`, 60)) > 60) return tooMany();
    await store.addPractice(s.email, course, body.correct);
    return json(200, { ok: true });
  }

  const mock = path.match(/^\/api\/mock\/([a-z0-9-]{1,60})\/submit$/);
  if (method === "POST" && mock) {
    const key = ANSWERS[mock[1]!];
    if (!key) return json(404, { error: "Unknown test." });
    if ((await store.rateHit(`mock#${sha256(s.email)}`, 3600)) > 30) return tooMany();
    const body = parseBody(req);
    const given = body?.answers;
    if (!given || typeof given !== "object" || Array.isArray(given)) return json(400, { error: "Bad request." });
    const seconds = Math.max(0, Math.min(Number(body?.seconds) || 0, key.minutes * 60 + 120));
    const review = key.questions.map((q) => {
      const a = (given as Record<string, unknown>)[q.id];
      const chosen = Number.isInteger(a) && (a as number) >= 0 && (a as number) < q.count ? (a as number) : null;
      return { id: q.id, chosen, answer: q.answer, correct: chosen === q.answer, explain: q.explain };
    });
    const score = review.filter((r) => r.correct).length;
    await store.putAttempt(s.email, { slug: mock[1]!, course: key.course, at: new Date().toISOString(), score, total: review.length, seconds });
    return json(200, { score, total: review.length, review });
  }

  // ---- Owner dashboard ----
  if (path.startsWith("/api/admin/")) {
    if (!isAdmin(s.email)) return json(403, { error: "Forbidden" });
    if (method === "GET" && path === "/api/admin/leads") {
      const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200);
      return json(200, await store.listLeads(limit, req.query.cursor?.slice(0, 2000)));
    }
    const m = path.match(/^\/api\/admin\/leads\/([0-9a-f-]{36})$/);
    if (method === "PATCH" && m) {
      const status = parseBody(req)?.status;
      if (!["new", "contacted", "won", "lost"].includes(status as string)) return json(422, { errors: { status: "Unknown status." } });
      return (await store.updateLeadStatus(m[1]!, status as LeadStatus)) ? json(200, { ok: true }) : json(404, { error: "Not found." });
    }
  }

  return json(404, { error: "Not found." });
}
