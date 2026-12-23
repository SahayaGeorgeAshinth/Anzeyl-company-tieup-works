#!/usr/bin/env node
// Adds a strict, per-page Content-Security-Policy <meta> to every exported HTML file.
// A static export cannot use nonces, so we allow exactly the inline scripts Next.js wrote, by sha256 hash.
// The CloudFront / .htaccess header policy covers everything else (frame-ancestors, styles, connect).
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const dir = process.argv[2] ?? "out";
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : []; });
const files = walk(dir);
let total = 0;
for (const f of files) {
  let html = readFileSync(f, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  if (/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) throw new Error(`${f}: inline event handler found, which the CSP would block`);
  const hashes = new Set();
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    const type = (m[1].match(/type="([^"]+)"/) ?? [])[1];
    if (type && !/javascript|module/.test(type)) continue; // JSON-LD and data blocks never run
    if (!m[2]) continue;
    hashes.add(`'sha256-${createHash("sha256").update(m[2], "utf8").digest("base64")}'`);
  }
  // Google's script is allowed only in builds that have a GA ID, and ga.js still waits for the visitor's yes.
  const ga = /<script[^>]*\bsrc="\/ga\.js"/.test(html) ? ["https://www.googletagmanager.com"] : [];
  const csp = ["script-src 'self'", ...hashes, ...ga].join(" ") + "; object-src 'none'; base-uri 'self'";
  // A page whose <head> can't be found would go out with no policy at all, so that stops the build.
  if (!/<head(?:\s[^>]*)?>/.test(html)) throw new Error(`${f}: no <head> to put the Content-Security-Policy in`);
  html = html.replace(/<head(?:\s[^>]*)?>/, (h) => `${h}<meta http-equiv="Content-Security-Policy" content="${csp}"/>`);
  writeFileSync(f, html);
  total += hashes.size;
}
console.log(`csp: ${files.length} pages, ${total} inline script hashes`);
