// Edge cases found in the review of 23 Dec 2026. Each block names the bug it guards against.
import { describe, it, expect, beforeEach } from "vitest";
import { handle, type Req, type Deps } from "../src/app.js";
import { memoryStore, type Store } from "../src/store.js";
import { hashPassword, verifyPassword } from "../src/auth.js";
import { normPhone, validatePassword } from "../src/validate.js";

const ORIGIN = "https://anzeylsolutions.in";
let deps: Deps & { sent: string[] };
beforeEach(() => {
  const sent: string[] = [];
  deps = {
    store: memoryStore(),
    mailer: { async send(_to, subject) { sent.push(subject); } },
    config: { allowedOrigins: [ORIGIN], adminEmails: [], leadTo: ["info@anzeylsolutions.in"], siteName: "Anzeyl", ipSalt: "salt" },
    sent,
  };
});
const req = (method: string, path: string, body?: unknown): Req => ({
  method, path, query: {}, ip: "10.9.9.9", headers: { origin: ORIGIN, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
});
const lead = { name: "Priya Sharma", phone: "98765 43210", area: "AI software", page: "/" };

describe("stored password hashes that are damaged", () => {
  it("never let a password in when the stored key is empty", async () => {
    // An empty key used to compare equal to an empty scrypt result, so any password worked.
    expect(await verifyPassword("anything at all", "scrypt$32768$8$1$AAAAAAAAAAAAAAAAAAAAAA$")).toBe(false);
    expect(await verifyPassword("", "scrypt$32768$8$1$$")).toBe(false);
  });
  it("fail closed instead of throwing on odd costs or a short key", async () => {
    for (const bad of ["scrypt$3$8$1$AAAA$AAAA", "scrypt$99999999$8$1$AAAA$" + "A".repeat(43), "scrypt$32768$8$1$AA$AAAA", "scrypt$abc$8$1$AA$" + "A".repeat(43), "bcrypt$x", "", "scrypt$32768$8$1$!!$" + "A".repeat(43)])
      await expect(verifyPassword("a-long-passphrase", bad)).resolves.toBe(false);
  });
  it("still check good hashes, right and wrong", async () => {
    const h = await hashPassword("a-long-passphrase");
    expect(await verifyPassword("a-long-passphrase", h)).toBe(true);
    expect(await verifyPassword("a-long-passphrasf", h)).toBe(false);
  });
  it("answer a login against a damaged record with 401, not a crash", async () => {
    await deps.store.createUser({ email: "ravi@example.com", name: "Ravi", phone: "", hash: "scrypt$32768$8$1$AAAA$", createdAt: "2026-12-01T00:00:00Z" });
    const r = await handle(req("POST", "/api/auth/login", { email: "ravi@example.com", password: "whatever-you-like" }), deps);
    expect(r.status).toBe(401);
  });
});

describe("easy passwords", () => {
  it.each(["password12", "Password123", "password!!", "0123456789", "123456789012", "1234567890", "qwertyuiop", "QWERTYUIOP1", "aaaaaaaaaaaa"])("refuses %s", (p) =>
    expect(validatePassword(p)).toBe("That password is too easy to guess."));
  it.each(["password managers are great", "Passwords4Life and more", "0123456789 is my bus number", "qwertyuiop keyboard row"])("allows the sentence %s", (p) =>
    expect(validatePassword(p)).toBeNull());
});

describe("phone digits from any script", () => {
  it.each([
    ["\u0be6\u0bef\u0bee\u0bed\u0bec\u0beb\u0bea\u0be9\u0be8\u0be7".slice(1) + "\u0be6", "+919876543210"], // Tamil, 9876543210
    ["\u1049\u1048\u1047\u1046\u1045\u1044\u1043\u1042\u1041\u1040", "+919876543210"], // Myanmar, not in the old list
    ["\uff0b971 50 123 4567", "+971501234567"], // full-width plus
  ])("reads %s", (typed, saved) => expect(normPhone(typed)).toBe(saved));
});

describe("honeypot while the database is down", () => {
  it("gives a bot the same 201 as a real enquiry", async () => {
    const down: Store = { ...deps.store, putLead: async () => { throw new Error("timeout"); } };
    const r = await handle(req("POST", "/api/leads", { ...lead, contact_ref: "http://spam.example" }), { ...deps, store: down });
    expect(r.status).toBe(201);
    expect(deps.sent).toHaveLength(0);
  });
  it("still tells a real person when nothing could be kept", async () => {
    const down: Store = { ...deps.store, putLead: async () => { throw new Error("timeout"); } };
    const r = await handle(req("POST", "/api/leads", lead), { ...deps, store: down, mailer: { send: async () => { throw new Error("ses down"); } } });
    expect(r.status).toBe(503);
  });
});

describe("HEAD requests", () => {
  it("answer the health check, for uptime monitors", async () => {
    expect((await handle({ ...req("HEAD", "/api/health"), headers: {} }, deps)).status).toBe(200);
  });
  it("change nothing anywhere else", async () => {
    const r = await handle({ ...req("HEAD", "/api/leads"), headers: {} }, deps);
    expect(r.status).toBe(404);
    expect((await deps.store.listLeads(10)).items).toHaveLength(0);
  });
});

describe("memory store pages", () => {
  it("end at a cursor it doesn't know, instead of starting again", async () => {
    for (let i = 0; i < 3; i++) await handle(req("POST", "/api/leads", { ...lead, name: `Person ${"abc"[i]}`, phone: `9876543${210 + i}` }), deps);
    const first = await deps.store.listLeads(2);
    expect(first.items).toHaveLength(2);
    expect((await deps.store.listLeads(2, first.cursor)).items).toHaveLength(1);
    expect(await deps.store.listLeads(2, "not-a-real-id")).toEqual({ items: [] });
  });
});
