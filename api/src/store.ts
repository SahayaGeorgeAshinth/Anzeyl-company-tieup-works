export interface User { email: string; name: string; phone: string; hash: string; createdAt: string; /** ms epoch of the last password change; older sessions stop working */ pwAt?: number }
export type LeadStatus = "new" | "contacted" | "won" | "lost";
export interface Lead {
  id: string; createdAt: string; status: LeadStatus;
  name: string; phone: string; email: string; company: string; area: string; problem: string; page: string; source: string;
}
export interface Attempt { slug: string; course: string; at: string; score: number; total: number; seconds: number }
export interface Progress { practice: Record<string, { answered: number; correct: number }>; attempts: Attempt[] }

export interface Store {
  /** Adds one hit to a fixed window counter and returns the count in this window. */
  rateHit(key: string, windowSec: number): Promise<number>;
  getUser(email: string): Promise<User | null>;
  /** Returns false when the email is already registered. */
  createUser(u: User): Promise<boolean>;
  putSession(hash: string, email: string, expiresAt: number): Promise<void>;
  getSession(hash: string): Promise<{ email: string; expiresAt: number } | null>;
  deleteSession(hash: string): Promise<void>;
  putLead(l: Lead): Promise<void>;
  listLeads(limit: number, cursor?: string): Promise<{ items: Lead[]; cursor?: string }>;
  updateLeadStatus(id: string, status: LeadStatus): Promise<boolean>;
  addPractice(email: string, course: string, correct: boolean): Promise<void>;
  putAttempt(email: string, a: Attempt): Promise<void>;
  getProgress(email: string): Promise<Progress>;
  /** One-time password reset tokens, stored hashed. */
  putReset(hash: string, email: string, expiresAt: number): Promise<void>;
  /** Returns and deletes the reset in one step, so a link works once. */
  takeReset(hash: string): Promise<{ email: string; expiresAt: number } | null>;
  setPassword(email: string, hash: string, pwAt: number): Promise<boolean>;
}

export function memoryStore(): Store & { _dump(): unknown } {
  const rate = new Map<string, number>(), users = new Map<string, User>(), sessions = new Map<string, { email: string; expiresAt: number }>();
  const resets = new Map<string, { email: string; expiresAt: number }>();
  const leads = new Map<string, Lead>(), practice = new Map<string, Map<string, { answered: number; correct: number }>>(), attempts = new Map<string, Attempt[]>();
  return {
    async rateHit(key, windowSec) { const w = `${key}#${Math.floor(Date.now() / 1000 / windowSec)}`; const n = (rate.get(w) ?? 0) + 1; rate.set(w, n); return n; },
    async getUser(e) { return users.get(e) ?? null; },
    async createUser(u) { if (users.has(u.email)) return false; users.set(u.email, u); return true; },
    async putSession(h, email, expiresAt) { sessions.set(h, { email, expiresAt }); },
    async getSession(h) { return sessions.get(h) ?? null; },
    async deleteSession(h) { sessions.delete(h); },
    async putLead(l) { leads.set(l.id, l); },
    async listLeads(limit, cursor) {
      const all = [...leads.values()].sort((a, b) => (b.createdAt + b.id).localeCompare(a.createdAt + a.id));
      const start = cursor ? all.findIndex((l) => l.id === cursor) + 1 : 0;
      const items = all.slice(start, start + limit);
      return { items, cursor: start + limit < all.length ? items.at(-1)?.id : undefined };
    },
    async updateLeadStatus(id, status) { const l = leads.get(id); if (!l) return false; l.status = status; return true; },
    async addPractice(email, course, correct) {
      const m = practice.get(email) ?? new Map(); const c = m.get(course) ?? { answered: 0, correct: 0 };
      c.answered++; if (correct) c.correct++; m.set(course, c); practice.set(email, m);
    },
    async putAttempt(email, a) { attempts.set(email, [a, ...(attempts.get(email) ?? [])]); },
    async getProgress(email) {
      return { practice: Object.fromEntries(practice.get(email) ?? []), attempts: (attempts.get(email) ?? []).slice(0, 20) };
    },
    async putReset(h, email, expiresAt) { resets.set(h, { email, expiresAt }); },
    async takeReset(h) { const r = resets.get(h) ?? null; resets.delete(h); return r; },
    async setPassword(email, hash, pwAt) { const u = users.get(email); if (!u) return false; u.hash = hash; u.pwAt = pwAt; return true; },
    _dump: () => ({ leads: [...leads.values()], users: [...users.keys()] }),
  };
}
