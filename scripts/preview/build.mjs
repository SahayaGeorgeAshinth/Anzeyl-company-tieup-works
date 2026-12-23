#!/usr/bin/env node
// Builds preview/index.html: the whole site in one file, for sharing before launch.
//   npm run preview:page
// It bundles the real pages and components from web/src (nothing is copied by hand, so it can't fall behind the site)
// with small stand-ins for Next.js links and routing. Forms, accounts and scores use the demo backend in
// web/src/lib/demo.ts and stay in the visitor's browser. Addresses live after the #, for example #/students/.
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "../.."), app = join(root, "web/src/app");
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(app).filter((f) => f.endsWith(`${sep}page.tsx`)).map((f) => {
  const dir = relative(app, dirname(f)).split(sep).join("/");
  return { file: f, route: dir ? `/${dir}/` : "/" };
}).sort((a, b) => a.route.split("[").length - b.route.split("[").length); // fixed addresses before [slug] ones
// The site loads its fonts through next/font (layout.tsx). Here they come from the same packages' own CSS.
const fonts = ["@fontsource-variable/bricolage-grotesque/opsz.css", ...[400, 500, 600].map((w) => `@fontsource/ibm-plex-sans/${w}.css`)];
const styles = [...fonts, ...[...readFileSync(join(app, "layout.tsx"), "utf8").matchAll(/^import "([^"]+\.css)";/gm)].map((m) => m[1])];

// Mock test answers never ship with the real site; the preview has no server, so it carries them.
const { courses } = JSON.parse(readFileSync(join(root, "content/courses.json"), "utf8"));
const answers = Object.fromEntries(courses.map((c) => [c.mock.slug, { course: c.slug, questions: c.mock.questions.map(({ id, answer, explain }) => ({ id, answer, explain })) }]));

const entry = `
${styles.map((s) => `import ${JSON.stringify(s)};`).join("\n")}
import { createElement as h, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { loc, go, onRoute } from "preview:router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Dock } from "@/components/Dock";
import { Effects } from "@/components/Effects";
import { isLive } from "@/lib/guides";
import NotFound from "@/app/not-found";
${pages.map((p, i) => `import * as p${i} from ${JSON.stringify(p.file)};`).join("\n")}
const PAGES = [${pages.map((p, i) => `[${JSON.stringify(p.route)}, p${i}]`).join(", ")}];
const ANSWERS = ${JSON.stringify(answers)};
// The online preview's frame blocks confirm() and answers no, which would make "start again" do nothing.
if (window.top !== window) window.confirm = () => true;
const realFetch = window.fetch.bind(window);
window.fetch = (u, o) => u === "/demo-answers.json" ? Promise.resolve(new Response(JSON.stringify(ANSWERS))) : realFetch(u, o);

async function match(path) {
  for (const [route, mod] of PAGES) {
    const names = [];
    const re = new RegExp("^" + route.replace(/\\[(\\w+)\\]/g, (_, n) => (names.push(n), "([^/]+)")) + "$");
    const m = path.match(re);
    if (!m) continue;
    const params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
    if (names.length) {
      const all = await mod.generateStaticParams();
      if (!all.some((x) => names.every((n) => x[n] === params[n]))) continue;
    }
    const props = { params: Promise.resolve(params), searchParams: Promise.resolve({}) };
    const meta = mod.metadata ?? (mod.generateMetadata ? await mod.generateMetadata(props) : {});
    const t = meta.title;
    return { el: await mod.default(props), title: typeof t === "string" ? t : t?.absolute ?? t?.default };
  }
  return { el: h(NotFound), title: "Page not found" };
}
window.__previewRoutes = async () => (await Promise.all(PAGES.map(async ([r, m]) => r.includes("[") ? (await m.generateStaticParams()).map((x) => r.replace(/\\[(\\w+)\\]/g, (_, n) => x[n])) : [r]))).flat();

let first = true;
function App() {
  const [page, setPage] = useState(null);
  useEffect(() => {
    let turn = 0;
    const show = async () => {
      const mine = ++turn, path = loc.pathname, r = await match(path).catch((e) => { console.error(e); return { el: h(NotFound) }; });
      if (mine !== turn) return;
      document.title = (r.title ?? "Anzeyl Solutions") + " (preview)";
      setPage({ ...r, key: path + loc.search });
    };
    void show();
    return onRoute(show);
  }, []);
  useEffect(() => {
    if (!page) return;
    const t = loc.hash && document.getElementById(loc.hash.slice(1));
    if (t) t.scrollIntoView({ behavior: "instant" }); else if (!first) scrollTo({ top: 0, behavior: "instant" });
    first = false;
  }, [page]);
  if (!page) return null;
  return [
    h("a", { key: "skip", className: "skip", href: "#main" }, "Skip to content"),
    h(Nav, { key: "nav", bizGuides: isLive("/business-guides/") }),
    h("main", { key: "main", id: "main" }, h("div", { key: page.key, style: { display: "contents" } }, page.el)),
    h(Footer, { key: "footer" }), h(Dock, { key: "dock" }), h(Effects, { key: "fx" + page.key }),
  ];
}
// Site links and on-page anchors work inside the one file; tel:, mailto: and outside links are left alone.
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href]");
  if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const to = a.getAttribute("href");
  if (to.startsWith("#")) {
    e.preventDefault();
    document.getElementById(to.slice(1))?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  } else if (/^\\/(?!\\/)/.test(to)) { e.preventDefault(); go(to); }
});
const bar = document.getElementById("pvbar");
bar.querySelector("button").addEventListener("click", () => { bar.hidden = true; });
createRoot(document.getElementById("app")).render(h(App));
`;

const router = `
const parse = () => new URL(location.hash.startsWith("#/") ? location.hash.slice(1) : "/", "https://preview.invalid");
let u = parse();
const subs = new Set();
const tell = () => subs.forEach((f) => f());
addEventListener("hashchange", () => { const n = parse(); if (n.href !== u.href) { u = n; tell(); } });
export const onRoute = (f) => { subs.add(f); return () => { subs.delete(f); }; };
export const go = (to, replace) => {
  const n = new URL(to, u); if (!/\\/$|\\.\\w+$/.test(n.pathname)) n.pathname += "/";
  const same = n.href === u.href; u = n;
  const at = "#" + n.pathname + n.search + n.hash;
  try { if (replace) window.history.replaceState(null, "", at); else if (!same) window.history.pushState(null, "", at); } catch {} // some preview hosts refuse; the page still changes
  tell();
};
addEventListener("popstate", () => { const n = parse(); if (n.href !== u.href) { u = n; tell(); } });
export const loc = {
  get pathname() { return u.pathname; }, get search() { return u.search; }, get hash() { return u.hash; }, get hostname() { return u.hostname; },
  get origin() { return u.origin; }, get href() { return u.href; }, set href(v) { go(v); },
  assign: (v) => go(v), replace: (v) => go(v, true), reload: () => tell(),
};
export const hist = { replaceState: (_s, _t, to) => { u = new URL(to, u); try { window.history.replaceState(null, "", "#" + u.pathname + u.search + u.hash); } catch {} } };
`;

const shims = {
  "preview:router": router,
  "next/link": `import { createElement } from "react"; export default function Link({ prefetch, replace, scroll, ...p }) { return createElement("a", p); }`,
  "next/navigation": `import { useSyncExternalStore } from "react"; import { loc, onRoute } from "preview:router";
    export const usePathname = () => useSyncExternalStore(onRoute, () => loc.pathname);
    export const notFound = () => { throw new Error("not found: " + loc.pathname); };`,
};
const plugin = {
  name: "preview",
  setup(b) {
    b.onResolve({ filter: /^(preview:router|next\/link|next\/navigation)$/ }, (a) => ({ path: a.path, namespace: "shim" }));
    b.onLoad({ filter: /.*/, namespace: "shim" }, (a) => ({ contents: shims[a.path], loader: "js", resolveDir: join(root, "web/src") }));
    b.onResolve({ filter: /^\.\/globals\.css$|^\.\/styles\// }, (a) => ({ path: join(app, a.path) }));
    // The site's own code asks the preview router where it is, instead of the browser.
    b.onLoad({ filter: /web[\\/]src[\\/].*\.tsx?$/ }, (a) => {
      const s = readFileSync(a.path, "utf8"), loader = a.path.endsWith("x") ? "tsx" : "ts";
      return /\b(location|history)\./.test(s) ? { contents: `import { loc as __loc, hist as __hist } from "preview:router";\n${s.replace(/(?<![.\w])location\.(?=pathname|search|hash|hostname|href|assign|replace|reload)/g, "__loc.").replace(/(?<![.\w])history\.replaceState/g, "__hist.replaceState")}`, loader } : { contents: s, loader };
    });
    // Latin letters only, and only the woff2 files, to keep the page small.
    b.onLoad({ filter: /@fontsource.*\.css$/ }, (a) => ({
      contents: readFileSync(a.path, "utf8").match(/@font-face\s*\{[^}]*\}/g).filter((f) => /-latin-(?!ext)/.test(f)).join("\n").replace(/,\s*url\([^)]*\.woff\)\s*format\([^)]*\)/g, ""), loader: "css",
    }));
  },
};

const r = await build({
  stdin: { contents: entry, resolveDir: join(root, "web/src"), loader: "js", sourcefile: "preview-entry.js" },
  bundle: true, write: false, outdir: "out", format: "iife", minify: true, jsx: "automatic", target: "es2022", legalComments: "none", logLevel: "warning",
  tsconfig: join(root, "web/tsconfig.json"), plugins: [plugin], loader: { ".woff2": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_DEMO": '"1"', "process.env": "{}" },
});
const js = r.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--");
const css = r.outputFiles.find((f) => f.path.endsWith(".css")).text.replace(/<\/style/gi, "<\\/style")
  + `:root{--font-display:"Bricolage Grotesque Variable";--font-body:"IBM Plex Sans"}`;
const icon = "data:image/svg+xml;base64," + readFileSync(join(root, "web/public/favicon.svg")).toString("base64");

const html = `<!DOCTYPE html>
<html lang="en-IN" class="js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Anzeyl website: working preview</title>
<meta name="claude:search" content="A clickable preview of the Anzeyl Solutions website before launch: home, services, tools, business guides, internships and contact pages, plus a students area with courses, study materials, practice questions, timed mock tests, sign-up, a dashboard and an owner leads page. Plum and burgundy design with an animated particle orb. Accounts and enquiries stay in this browser.">
<link rel="icon" href="${icon}">
<style>${css}
.pvbar{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:70;display:flex;align-items:center;gap:6px;padding:10px 6px 10px 16px;border-radius:999px;background:var(--ink);color:#fff;font:500 13px/1.3 "IBM Plex Sans",sans-serif;box-shadow:0 12px 30px -12px rgba(36,16,28,.5);width:max-content;max-width:calc(100% - 24px)}
.pvbar button{flex:none;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font:600 16px/1 sans-serif;cursor:pointer}.pvbar[hidden]{display:none}
@media(max-width:640px){.pvbar{bottom:92px;font-size:12px}}
@media(max-width:900px){body:has(nav ul.open) .pvbar{display:none}} /* it would cover the menu's last links */
</style>
</head>
<body>
<div id="app" style="display:contents"></div>
<p class="pvbar" id="pvbar"><span>Preview: accounts, scores and enquiries stay in this browser.</span><button type="button" aria-label="Hide this note">&times;</button></p>
<script>setTimeout(function(){document.documentElement.classList.add("done")},2600)</script>
<script>${js}</script>
</body>
</html>
`;
mkdirSync(join(root, "preview"), { recursive: true });
writeFileSync(join(root, "preview/index.html"), html);
console.log(`preview: ${pages.length} page files, ${Math.round(html.length / 1024)} KB -> preview/index.html`);
