"use client";
// PREVIEW ONLY. Used when the site is built with NEXT_PUBLIC_DEMO=1 (for the design preview link),
// where there is no backend. Everything is stored in this browser's localStorage.
// Production builds never import this file, and never ship demo-answers.json.
import type { ApiResult } from "./api";

type Store = { users: Record<string, { name: string; email: string; pw: string }>; me?: string; leads: Record<string, unknown>[]; practice: Record<string, { answered: number; correct: number }>; attempts: Record<string, unknown>[] };
const KEY = "anzeyl_demo";
const load = (): Store => { try { return JSON.parse(localStorage.getItem(KEY) ?? "") as Store; } catch { return { users: {}, leads: [], practice: {}, attempts: [] }; } };
const save = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const ok = <T,>(data: T): ApiResult<T> => ({ ok: true, data });
const no = (status: number, error: string, errors?: Record<string, string>): ApiResult<never> => ({ ok: false, status, error, errors });

export async function demoApi<T>(path: string, init: { method?: string; body?: unknown }): Promise<ApiResult<T>> {
  await new Promise((r) => setTimeout(r, 350));
  const s = load();
  const b = (init.body ?? {}) as Record<string, unknown>;
  const r = (x: ApiResult<unknown>) => { save(s); return x as ApiResult<T>; };
  if (path === "/leads") { s.leads.unshift({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "new", source: "preview", ...b, website: undefined }); return r(ok({ ok: true })); }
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
  if (!me) return r(no(401, "Please log in."));
  if (path === "/me") return r(ok({ name: me.name, email: me.email, admin: true }));
  if (path === "/progress") return r(ok({ practice: s.practice, attempts: s.attempts }));
  if (path === "/practice") { const c = (s.practice[String(b.course)] ??= { answered: 0, correct: 0 }); c.answered++; if (b.correct) c.correct++; return r(ok({ ok: true })); }
  const m = path.match(/^\/mock\/([a-z0-9-]+)\/submit$/);
  if (m) {
    const keys = (await (await fetch("/demo-answers.json")).json()) as Record<string, { course: string; questions: { id: string; answer: number; explain: string }[] }>;
    const k = keys[m[1]!]!;
    const ans = (b.answers ?? {}) as Record<string, number>;
    const review = k.questions.map((q) => ({ id: q.id, chosen: ans[q.id] ?? null, answer: q.answer, correct: ans[q.id] === q.answer, explain: q.explain }));
    const score = review.filter((x) => x.correct).length;
    s.attempts.unshift({ slug: m[1], course: k.course, at: new Date().toISOString(), score, total: review.length, seconds: Number(b.seconds) || 0 });
    return r(ok({ score, total: review.length, review }));
  }
  if (path.startsWith("/admin/leads")) {
    const id = path.split("/")[3];
    if (id && !id.startsWith("?")) { const l = s.leads.find((x) => x.id === id); if (l) l.status = b.status; return r(ok({ ok: true })); }
    return r(ok({ items: s.leads }));
  }
  return r(no(404, "Not found."));
}
