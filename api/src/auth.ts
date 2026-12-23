import { scrypt as _scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;
const N = 1 << 15, R = 8, P = 1, LEN = 32;

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(pw.normalize("NFKC"), salt, LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

// A fixed hash used when the email is unknown, so both paths take the same time.
const DUMMY = "scrypt$32768$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

// Only the settings this file writes. A damaged record (an empty key, odd costs) must fail closed: an empty key would
// otherwise compare equal to an empty result and let any password in, and odd costs would make scrypt throw.
const PART = /^[A-Za-z0-9_-]+$/;
export async function verifyPassword(pw: string, stored: string | undefined): Promise<boolean> {
  const parts = (stored ?? DUMMY).split("$");
  const [tag, n, r, p, s = "", h = ""] = parts;
  const ok = parts.length === 6 && tag === "scrypt" && n === String(N) && r === String(R) && p === String(P) && PART.test(s) && PART.test(h);
  const expected = Buffer.from(ok ? h : DUMMY.split("$")[5]!, "base64url");
  if (expected.length !== LEN) return false;
  // A damaged record still does the slow work, so it takes as long as a real wrong password.
  const key = await scrypt(pw.normalize("NFKC"), Buffer.from(ok ? s : "AAAAAAAAAAAAAAAAAAAAAA", "base64url"), LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return ok && stored !== undefined && timingSafeEqual(key, expected);
}

export const newToken = () => randomBytes(32).toString("base64url");
export const sha256 = (v: string) => createHash("sha256").update(v).digest("base64url");
export const SESSION_COOKIE = "__Host-anz_sess";
export const SESSION_DAYS = 7;
