import type { LeadDetails, LeadPatch, LeadStatus } from "./validate.js";
export type { LeadDetails, LeadPatch, LeadStatus };
export interface User { email: string; name: string; phone: string; hash: string; createdAt: string; /** ms epoch of the last password change; sessions opened with an older one stop working */ pwAt?: number }
export type LeadFlag = "spam" | "volume" | "repeat";
export interface Lead {
  id: string; createdAt: string; status: LeadStatus;
  name: string; phone: string; email: string; company: string; area: string; topic: string; problem: string; page: string; source: string;
  /** Kept for the team to check, with no email alert: hidden field filled, many from one connection, or one person many times. */ flagged?: LeadFlag;
  /** Agreed to later messages. consentVersion names the wording they read (CONSENT_WORDING in validate.ts). */
  consentUpdates: boolean; consentVersion?: string; consentAt?: string;
  details: LeadDetails;
  owner?: string; notes?: string; nextFollowUp?: string; /** Set once, on the first move away from "new". */ contactedAt?: string;
}
/** A daily counter. Taps use the event type; saved leads use "lead:business", "lead:student" or "lead:flagged". */
export interface Count { type: string; page: string; source: string; count: number }
export interface Attempt { slug: string; course: string; at: string; score: number; total: number; seconds: number }
/** `attempts` holds the newest 20. `taken` and `best` (percent) cover every attempt. */
export interface Progress { practice: Record<string, { answered: number; correct: number }>; attempts: Attempt[]; taken: number; best: number }
/** Newest first. */
export const summarise = (all: Attempt[]) => ({
  attempts: all.slice(0, 20), taken: all.length, best: all.reduce((b, a) => Math.max(b, a.total ? Math.round((a.score / a.total) * 100) : 0), 0),
});

export interface Store {
  /** Adds one hit to a fixed window counter and returns the count in this window. */
  rateHit(key: string, windowSec: number): Promise<number>;
  /** Reads the same counter without adding to it. */
  rateCount(key: string, windowSec: number): Promise<number>;
  /** A cheap read, so the health check notices a broken database. */
  ping(): Promise<void>;
  getUser(email: string): Promise<User | null>;
  /** Returns false when the email is already registered. */
  createUser(u: User): Promise<boolean>;
  /** pwAt is the user's own at login, so the session ends when the password changes. */
  putSession(hash: string, email: string, expiresAt: number, pwAt?: number): Promise<void>;
  getSession(hash: string): Promise<{ email: string; expiresAt: number; pwAt?: number } | null>;
  deleteSession(hash: string): Promise<void>;
  /** Returns false, changing nothing, when a lead with this id is already saved. */
  putLead(l: Lead): Promise<boolean>;
  getLead(id: string): Promise<Lead | null>;
  listLeads(limit: number, cursor?: string): Promise<{ items: Lead[]; cursor?: string }>;
  /** Returns the changed lead, or null when there is none. */
  updateLead(id: string, patch: LeadPatch, now: string): Promise<Lead | null>;
  /** Adds answers; one already given keeps its first value. False when the lead is unknown or older than `since`. */
  addLeadDetails(id: string, d: LeadDetails, since: string): Promise<boolean>;
  /** Adds one to a daily counter. With create false, returns false instead of starting a new counter. */
  addCount(day: string, c: Omit<Count, "count">, create: boolean): Promise<boolean>;
  listCounts(days: string[]): Promise<Count[]>;
  addPractice(email: string, course: string, correct: boolean): Promise<void>;
  /** The same start time and test again replaces the first copy. */
  putAttempt(email: string, a: Attempt): Promise<void>;
  getProgress(email: string): Promise<Progress>;
  /** One-time password reset tokens, stored hashed. */
  putReset(hash: string, email: string, expiresAt: number): Promise<void>;
  /** Returns the reset and uses it up in one step, so a link works once. */
  takeReset(hash: string): Promise<{ email: string; expiresAt: number } | null>;
  setPassword(email: string, hash: string, pwAt: number): Promise<boolean>;
}

export function memoryStore(): Store & { _dump(): unknown } {
  const rate = new Map<string, number>(), users = new Map<string, User>(), sessions = new Map<string, { email: string; expiresAt: number; pwAt?: number }>();
  const resets = new Map<string, { email: string; expiresAt: number }>();
  const counts = new Map<string, Map<string, Count>>();
  const windowKey = (key: string, sec: number) => `${key}#${Math.floor(Date.now() / 1000 / sec)}`;
  const leads = new Map<string, Lead>(), practice = new Map<string, Map<string, { answered: number; correct: number }>>(), attempts = new Map<string, Attempt[]>();
  return {
    async rateHit(key, windowSec) { const w = windowKey(key, windowSec); const n = (rate.get(w) ?? 0) + 1; rate.set(w, n); return n; },
    async rateCount(key, windowSec) { return rate.get(windowKey(key, windowSec)) ?? 0; },
    async ping() {},
    async getUser(e) { const u = users.get(e); return u ? { ...u } : null; }, // a copy, like DynamoDB, so a later change doesn't show in it
    async createUser(u) { if (users.has(u.email)) return false; users.set(u.email, u); return true; },
    async putSession(h, email, expiresAt, pwAt) { sessions.set(h, { email, expiresAt, pwAt }); },
    async getSession(h) { return sessions.get(h) ?? null; },
    async deleteSession(h) { sessions.delete(h); },
    async putLead(l) { if (leads.has(l.id)) return false; leads.set(l.id, structuredClone(l)); return true; },
    async getLead(id) { return leads.get(id) ?? null; },
    async listLeads(limit, cursor) {
      const all = [...leads.values()].sort((a, b) => (b.createdAt + b.id).localeCompare(a.createdAt + a.id));
      // An unknown cursor (an enquiry deleted, or a made-up value) ends the list, like DynamoDB, instead of starting over.
      const at = cursor ? all.findIndex((l) => l.id === cursor) : -1;
      if (cursor && at < 0) return { items: [] };
      const start = at + 1;
      const items = all.slice(start, start + limit);
      return { items, cursor: start + limit < all.length ? items.at(-1)?.id : undefined };
    },
    async updateLead(id, patch, now) {
      const l = leads.get(id); if (!l) return null;
      Object.assign(l, patch); if (patch.status && patch.status !== "new") l.contactedAt ??= now;
      return l;
    },
    async addLeadDetails(id, d, since) { const l = leads.get(id); if (!l || l.createdAt < since) return false; l.details = { ...d, ...l.details }; return true; },
    async addCount(day, c, create) {
      const m = counts.get(day) ?? new Map<string, Count>(), k = `${c.type}#${c.page}#${c.source}`, old = m.get(k);
      if (!old && !create) return false;
      m.set(k, { ...c, count: (old?.count ?? 0) + 1 }); counts.set(day, m); return true;
    },
    async listCounts(days) { return days.flatMap((d) => [...(counts.get(d)?.values() ?? [])]); },
    async addPractice(email, course, correct) {
      const m = practice.get(email) ?? new Map(); const c = m.get(course) ?? { answered: 0, correct: 0 };
      c.answered++; if (correct) c.correct++; m.set(course, c); practice.set(email, m);
    },
    async putAttempt(email, a) { attempts.set(email, [a, ...(attempts.get(email) ?? []).filter((x) => x.at !== a.at || x.slug !== a.slug)].sort((x, y) => (x.at < y.at ? 1 : x.at > y.at ? -1 : 0))); },
    async getProgress(email) {
      return { practice: Object.fromEntries(practice.get(email) ?? []), ...summarise(attempts.get(email) ?? []) };
    },
    async putReset(h, email, expiresAt) { resets.set(h, { email, expiresAt }); },
    async takeReset(h) { const r = resets.get(h) ?? null; resets.delete(h); return r; },
    async setPassword(email, hash, pwAt) { const u = users.get(email); if (!u) return false; u.hash = hash; u.pwAt = pwAt; return true; },
    _dump: () => ({ leads: [...leads.values()], users: [...users.keys()] }),
  };
}
