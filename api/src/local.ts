// Local preview: serves the exported site and the API (in-memory store, emails printed to the console).
// Usage: npm run preview (from the repo root) then open http://localhost:4173
// To open /admin/: sign up with an admin email, then use "Forgot password" once. The reset link is printed here.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve, sep } from "node:path";
import { handle } from "./app.js";
import { memoryStore } from "./store.js";

const root = resolve(process.argv[2] ?? "web/out");
const port = Number(process.env.PORT ?? 4173);
const origin = `http://localhost:${port}`;
const store = memoryStore();
const deps = {
  store,
  mailer: { async send(to: string, subject: string, text: string) { console.log(`\n[email to ${to}] ${subject}\n${text}\n`); } },
  config: { allowedOrigins: [origin, `http://127.0.0.1:${port}`], adminEmails: (process.env.ADMIN_EMAILS ?? "owner@example.com").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean), leadTo: ["team@example.com"], siteName: "Anzeyl", ipSalt: "local", confirmEmails: process.env.CONFIRM_EMAILS === "1" },
  log: (m: string, e?: object) => console.log(m, e ?? ""),
};
const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2", ".png": "image/png", ".ico": "image/x-icon" };

createServer(async (req, res) => {
  // An address like //x or /%E0 can't be read. Answer it, so one bad request doesn't stop the preview.
  let url: URL, p: string;
  try { url = new URL(req.url ?? "/", origin); p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end("Bad address"); }
  if (url.pathname.startsWith("/api/")) {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : v]));
    // Plain http can't hold a Secure cookie, and a "__Host-" cookie must be Secure, so browsers drop it and
    // nobody stays logged in. Here only: send it as a plain "anz_sess" cookie and map it back on the way in.
    if (headers.cookie) headers.cookie = headers.cookie.replace(/(^|;\s*)anz_sess=/, "$1__Host-anz_sess=");
    let r;
    try {
      r = await handle({ method: req.method ?? "GET", path: url.pathname, headers, body: Buffer.concat(chunks).toString() || undefined, ip: req.socket.remoteAddress ?? "", query: Object.fromEntries(url.searchParams) }, deps);
    } catch (e) {
      console.error("api error", e);
      r = { status: 500, headers: { "content-type": "application/json" }, body: JSON.stringify({ error: "Something went wrong." }) };
    }
    const cookies = "cookies" in r && r.cookies ? r.cookies.map((c) => c.replace("; Secure", "").replace(/^__Host-anz_sess=/, "anz_sess=")) : null;
    res.writeHead(r.status, { ...r.headers, ...(cookies ? { "set-cookie": cookies } : {}) });
    return res.end(r.body);
  }
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(root, p));
  // root + separator, so "web/out" can't reach a sibling folder such as "web/out-old".
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(400); return res.end(); }
  try {
    // Folders without a trailing slash (/courses) redirect like the live hosts do.
    if ((await stat(file)).isDirectory()) { res.writeHead(301, { location: `${url.pathname}/${url.search}` }); return res.end(); }
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
  }
}).listen(port, () => console.log(`Preview on ${origin} (admin: ${deps.config.adminEmails.join(", ")})`));
