// Local preview: serves the exported site and the API (in-memory store, emails printed to the console).
// Usage: npm run preview (from the repo root) then open http://localhost:4173
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { handle } from "./app.js";
import { memoryStore } from "./store.js";

const root = normalize(process.argv[2] ?? "web/out");
const port = Number(process.env.PORT ?? 4173);
const origin = `http://localhost:${port}`;
const store = memoryStore();
const deps = {
  store,
  mailer: { async send(to: string, subject: string, text: string) { console.log(`\n[email to ${to}] ${subject}\n${text}\n`); } },
  config: { allowedOrigins: [origin, `http://127.0.0.1:${port}`], adminEmails: (process.env.ADMIN_EMAILS ?? "owner@example.com").split(","), leadTo: "team@example.com", siteName: "Anzeyl", ipSalt: "local" },
  log: (m: string, e?: object) => console.log(m, e ?? ""),
};
const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml", ".woff2": "font/woff2", ".png": "image/png", ".ico": "image/x-icon" };

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", origin);
  if (url.pathname.startsWith("/api/")) {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const r = await handle({ method: req.method ?? "GET", path: url.pathname, headers: Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : v])), body: Buffer.concat(chunks).toString() || undefined, ip: req.socket.remoteAddress ?? "", query: Object.fromEntries(url.searchParams) }, deps);
    // Local http can't keep a Secure cookie on some browsers; drop the flag and __Host- rules here only.
    res.writeHead(r.status, { ...r.headers, ...(r.cookies ? { "set-cookie": r.cookies.map((c) => c.replace("; Secure", "")) } : {}) });
    return res.end(r.body);
  }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(root, p));
  if (!file.startsWith(root)) { res.writeHead(400); return res.end(); }
  try {
    await stat(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
  }
}).listen(port, () => console.log(`Preview on ${origin} (admin: ${deps.config.adminEmails.join(", ")})`));
