"use client";
// PREVIEW ONLY. Used when the site is built with NEXT_PUBLIC_DEMO=1 (for the design preview link),
// where there is no backend. Everything is stored in this browser's localStorage. Answers have the same shape as api/src/app.ts.
// Production builds never import this file, and never ship demo-answers.json.
import type { ApiResult } from "./api";
import { normPhone, rules } from "./rules";

type Row = Record<string, unknown> & { id: string; createdAt: string };
type Store = { users: Record<string, { name: string; email: string; pw: string }>; me?: string; leads: Row[]; practice: Record<string, { answered: number; correct: number }>; attempts: Record<string, unknown>[]; counts?: { day: string; type: string; page: string; source: string; count: number }[] };
const KEY = "anzeyl_demo", STUDENT = ["An internship", "A course", "Mock tests"];
const load = (): Store => { try { return JSON.parse(localStorage.getItem(KEY) ?? "") as Store; } catch { return { users: {}, leads: [], practice: {}, attempts: [] }; } };
const save = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const ok = <T,>(data: T): ApiResult<T> => ({ ok: true, data });
const no = (status: number, error: string, errors?: Record<string, string>): ApiResult<never> => ({ ok: false, status, error, errors });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function demoApi<T>(path: string, init: { method?: string; body?: unknown }): Promise<ApiResult<T>> {
  await new Promise((r) => setTimeout(r, 350));
  const s = load();
  const b = (init.body ?? {}) as Record<string, unknown>;
  const r = (x: ApiResult<unknown>) => { save(s); return x as ApiResult<T>; };
  if (path === "/leads") {
    const { contact_ref: trap, id: given, ...v } = b;
    const id = text(given) || crypto.randomUUID(), done = ok({ ok: true, ref: id.slice(0, 6).toUpperCase() });
    if (s.leads.some((l) => l.id === id)) return r(done);
    const phone = normPhone(text(v.phone)) ?? "", mail = text(v.email), email = rules.email!(mail) === true ? mail.toLowerCase() : "";
    if (!phone && (STUDENT.includes(text(v.area)) || !email)) return r(no(422, "", { phone: "Please enter a valid phone number, for example 98765 43210." }));
    s.leads.unshift({ ...v, id, createdAt: new Date().toISOString(), status: "new", phone, email, source: text(v.source) || "preview", details: {}, ...(trap ? { flagged: "spam" } : {}) });
    return r(done);
  }
  const details = path.match(/^\/leads\/([^/]+)\/details$/);
  if (details) {
    const l = s.leads.find((x) => x.id === details[1]);
    if (!l || Date.now() - Date.parse(l.createdAt) > 30 * 60_000) return r(no(410, "This enquiry can't be changed any more."));
    l.details = { ...b, ...(l.details as object) };
    return r(ok({ ok: true }));
  }
  if (path === "/events") {
    const day = new Date().toISOString().slice(0, 10), all = (s.counts ??= []), e = { day, type: text(b.type), page: text(b.page), source: text(b.source) || "direct" };
    const old = all.find((c) => c.day === e.day && c.type === e.type && c.page === e.page && c.source === e.source);
    if (old) old.count++; else all.push({ ...e, count: 1 });
    return r(ok({ ok: true }));
  }
  if (path === "/auth/signup") {
    const email = String(b.email).toLowerCase();
    if (s.users[email]) return r(no(409, "", { email: "An account with this email already exists. Try logging in." }));
    s.users[email] = { name: String(b.name), email, pw: String(b.password) }; s.me = email; return r(ok({ name: b.name }));
  }
  if (path === "/auth/login") {
    const u = s.users[String(b.email).toLowerCase()];
    if (!u || u.pw !== b.password) return r(no(401, "That email and password don't match. In this preview, create an account first."));
    s.me = u.email; return r(ok({ name: u.name }));
  }
  if (path === "/auth/logout") { delete s.me; return r(ok({ ok: true })); }
  if (path === "/auth/forgot") return r(ok({ ok: true }));
  if (path === "/auth/reset") return r(no(400, "Password reset emails aren't sent in this preview."));
  const me = s.me ? s.users[s.me] : undefined;
  const m = path.match(/^\/mock\/([a-z0-9-]+)\/submit$/);
  if (m) {
    const keys = (await (await fetch("/demo-answers.json")).json()) as Record<string, { course: string; questions: { id: string; answer: number; explain: string }[] }>;
    const k = keys[m[1]!];
    if (!k) return r(no(404, "Unknown test."));
    const ans = (b.answers ?? {}) as Record<string, number>;
    const review = k.questions.map((q) => ({ id: q.id, chosen: ans[q.id] ?? null, answer: q.answer, correct: ans[q.id] === q.answer, explain: q.explain }));
    const score = review.filter((x) => x.correct).length;
    const now = Date.now(), began = Number(b.started), at = new Date(began > now - 7 * 864e5 && began <= now ? began : now).toISOString();
    if (me) s.attempts = [{ slug: m[1], course: k.course, at, score, total: review.length, seconds: Number(b.seconds) || 0 }, ...s.attempts.filter((a) => a.at !== at || a.slug !== m[1])];
    return r(ok({ score, total: review.length, review, saved: !!me }));
  }
  if (!me) return r(no(401, "Please log in."));
  if (path === "/me") return r(ok({ name: me.name, email: me.email, admin: true }));
  if (path === "/progress") return r(ok({ practice: s.practice, attempts: s.attempts.slice(0, 20), taken: s.attempts.length, best: s.attempts.reduce((x, a) => Math.max(x, Math.round((Number(a.score) / Number(a.total)) * 100) || 0), 0) }));
  if (path === "/practice") { const c = (s.practice[String(b.course)] ??= { answered: 0, correct: 0 }); c.answered++; if (b.correct) c.correct++; return r(ok({ ok: true })); }
  const url = new URL(path, "https://preview.invalid"), id = url.pathname.match(/^\/admin\/leads\/([^/]+)$/)?.[1];
  if (id) {
    const l = s.leads.find((x) => x.id === id);
    if (!l) return r(no(404, "Not found."));
    for (const f of ["status", "owner", "notes", "nextFollowUp"]) if (b[f] !== undefined) l[f] = b[f];
    if (b.status && b.status !== "new") l.contactedAt ??= new Date().toISOString();
    return r(ok({ ok: true, contactedAt: l.contactedAt }));
  }
  if (url.pathname === "/admin/leads") {
    const limit = Number(url.searchParams.get("limit")) || 50, at = s.leads.findIndex((l) => l.id === url.searchParams.get("cursor")) + 1, items = s.leads.slice(at, at + limit);
    return r(ok({ items, cursor: at + limit < s.leads.length ? items.at(-1)?.id : undefined }));
  }
  if (url.pathname === "/admin/stats") {
    const since = Date.now() - (Number(url.searchParams.get("days")) || 7) * 864e5;
    const leads = { total: 0, business: 0, student: 0, flagged: 0, bySource: {} as Record<string, number> };
    for (const l of s.leads.filter((x) => Date.parse(x.createdAt) >= since)) {
      leads.total++; leads[l.flagged ? "flagged" : STUDENT.includes(text(l.area)) ? "student" : "business"]++;
      if (!l.flagged) { const k = text(l.source) || "direct"; leads.bySource[k] = (leads.bySource[k] ?? 0) + 1; }
    }
    const events = (s.counts ?? []).filter((c) => Date.parse(c.day) >= since - 864e5).map(({ type, page, source, count }) => ({ type, page, source, count }));
    return r(ok({ leads, events }));
  }
  return r(no(404, "Not found."));
}
