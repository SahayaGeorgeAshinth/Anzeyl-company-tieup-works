#!/usr/bin/env node
// The last check before anything goes live. deploy.yml runs it; previews and pull requests don't, so work in progress still builds.
//   node scripts/check-launch.mjs --settings   only the build settings (first step of a deploy, before the slow ones)
//   node scripts/check-launch.mjs              settings, content files and every built page in web/out (after the build, before any upload)
//   node scripts/check-launch.mjs --words      only pressure wording in web/out (also runs in CI)
// --root <folder> checks another copy of the repo (used by the tests). Exits 1 and lists every problem it finds.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const at = args.indexOf("--root");
const root = at >= 0 ? args[at + 1] : join(dirname(fileURLToPath(import.meta.url)), "..");
const mode = args.includes("--settings") ? "settings" : args.includes("--words") ? "words" : "all";
const out = join(root, "web/out");
const env = (k) => (process.env[k] ?? "").trim();
const problems = new Map(); // message -> where it was found
const bad = (msg, where) => problems.set(msg, [...(problems.get(msg) ?? []), ...(where ? [where] : [])]);

const notReal = (host) => /^(localhost|127\.|\[)|(^|\.)example(\.(com|org|net))?$|\.(test|local|localhost|invalid)$/.test(host);
const url = (v) => { try { return new URL(v); } catch { return null; } };
const siteUrl = env("NEXT_PUBLIC_SITE_URL"), site = url(siteUrl);

function settings() {
  if (!siteUrl) bad("SITE_URL is empty. Without it every page tells Google the wrong address.");
  else if (!site || site.protocol !== "https:" || site.origin !== siteUrl || notReal(site.hostname) || site.hostname.startsWith("www."))
    bad(`SITE_URL must be the real address with https, without www and without a slash at the end. It is "${siteUrl}".`);
  if (!/^\+\d{10,15}$/.test(env("NEXT_PUBLIC_PHONE")) || /0{8}/.test(env("NEXT_PUBLIC_PHONE"))) bad("PHONE must be a real number like +919876543210, with the plus and no spaces.");
  if (!/^\d{10,15}$/.test(env("NEXT_PUBLIC_WHATSAPP")) || /0{8}/.test(env("NEXT_PUBLIC_WHATSAPP"))) bad("WHATSAPP must be a real number like 919876543210, without the plus or spaces.");
  const mail = env("NEXT_PUBLIC_EMAIL");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) || notReal(mail.split("@")[1])) bad("EMAIL must be the real public inbox.");
  if (env("NEXT_PUBLIC_GA_ID") && !/^G-[A-Z0-9]{4,16}$/.test(env("NEXT_PUBLIC_GA_ID"))) bad("GA_ID must look like G-XXXXXXXXXX, or be left out.");
  if (env("NEXT_PUBLIC_DEMO") === "1") bad("NEXT_PUBLIC_DEMO is on: forms would only pretend to send.");
  if (env("RELEASE_ALL") === "1") bad("RELEASE_ALL is on: it would publish every article at once, ahead of its date.");
  const host = env("HOSTINGER_MODE");
  if (host && !["ssh", "ftp"].includes(host)) bad('HOSTINGER_MODE must be "ssh" or "ftp", or not set at all when the site is on AWS only.');
  if (host && !/^[A-Za-z0-9]{20,}$/.test(env("ORIGIN_SECRET"))) bad("The ORIGIN_SECRET secret is missing. Copy it from: terraform output -raw origin_secret");
}

const read = (p) => readFileSync(join(root, p), "utf8");
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const daysSince = (d) => (Date.now() - Date.parse(d)) / 864e5;

function content() {
  for (const [k, f] of Object.entries(JSON.parse(read("content/facts.json")))) {
    if (k.startsWith("_")) continue;
    if (f.value === null) { if (f.requiredForLaunch) bad("content/facts.json: these facts are needed before launch and have no value", k); }
    else if (f.confirmed !== true) bad("content/facts.json: Anzeyl has not confirmed these facts in writing (set confirmed to true, or value to null to leave the line out)", k);
  }
  if (/sample/i.test(JSON.parse(read("content/courses.json"))._note ?? "")) bad("content/courses.json still says SAMPLE CONTENT. Put in the real syllabus, then remove the _note.");

  const rates = existsSync(join(root, "web/src/lib/waRates.ts")) ? read("web/src/lib/waRates.ts") : "";
  const checked = rates.match(/\bcheckedOn:\s*["']([^"']*)["']/)?.[1], max = Number(rates.match(/\bMAX_AGE_DAYS\s*=\s*(\d+)/)?.[1] ?? 60);
  if (!isDay(checked)) bad("web/src/lib/waRates.ts has no checkedOn date for the WhatsApp rates.");
  else if (daysSince(checked) > max) bad(`WhatsApp rates were last checked on ${checked}, more than ${max} days ago. Check Meta's rate card, then update web/src/lib/waRates.ts.`);
  else if (daysSince(checked) < -1) bad(`WhatsApp rates have a checkedOn date in the future (${checked}).`);

  const { launchDate, order, initial } = JSON.parse(read("content/release.json"));
  if (!isDay(launchDate)) bad("content/release.json: set launchDate (YYYY-MM-DD) to the day the site goes live, or articles never move past the first batch.");
  else if (daysSince(launchDate) < 0) bad(`content/release.json: launchDate ${launchDate} is still to come, so this deploy would publish no articles.`);
  // Places in the queue decide the dates, so a gap or an article outside it would move the others, even live ones.
  const written = existsSync(join(root, "content/articles")) ? readdirSync(join(root, "content/articles")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : [];
  if (written.length > initial) for (const s of written) if (!order.includes(s)) bad("content/release.json: add these articles to the end of order", s);
  order.forEach((s, i) => { if (!written.includes(s) || order.indexOf(s) !== i) bad("content/release.json: order lists these twice, or before the article is written", s); });
}

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : []; });
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (m, h, d, n) => (h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(Number(d)) : ENT[n] ?? m));
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? decode(m[1]) : null; };

function pages() {
  if (!existsSync(join(out, "index.html"))) { bad("web/out has no built site. Run npm run build first."); return []; }
  return walk(out).map((f) => {
    const html = readFileSync(f, "utf8");
    // Scripts repeat the page's text as data, so only the markup itself is checked.
    const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    const tags = body.match(/<(?:meta|link)\b[^>]*>/g) ?? [];
    const meta = (k) => { const t = tags.find((x) => attr(x, "name") === k || attr(x, "property") === k); return t ? attr(t, "content") : null; };
    const link = tags.find((x) => attr(x, "rel") === "canonical");
    return {
      path: "/" + relative(out, f).split(sep).join("/").replace(/index\.html$/, ""), html, body, meta,
      canonical: link ? attr(link, "href") : null, noindex: /noindex/.test(meta("robots") ?? ""),
      // One line per block, so a sentence never runs on into the next card.
      lines: decode(body.replace(/<\/?(?:a|b|i|em|strong|span|small|code|mark|sup|sub|u|br)\b[^>]*>/g, " ").replace(/<[^>]+>/g, "\n")).split(/\n+/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean),
    };
  });
}

// Wording that invents pressure or promises what nobody can promise (docs/dark-pattern-check.md).
const PRESSURE = [
  /\b(?:only|just) (?:a few|few|\d+) (?:(?:seats?|spots?|places?|slots?) )?(?:left|remaining|available)\b/i, /\b(?:only|just) (?:a few|few|\d+) (?:seats?|spots?|slots?)\b/i,
  /(?<!in a |in no |no )\bhurry\b/i, /\b(?:last|final) chance\b/i, /\bact (?:now|fast)\b/i, /\blimited (?:seats?|slots?|time|period)\b/i,
  /\b(?:seats?|slots?|places?|spots?) (?:are )?(?:filling|going|selling) fast\b/i, /(?<!\b(?:an|after the|before the) )\boffer (?:ends|expires|closes)\b/i,
];
const PROMISE = [
  /\b100 ?(?:%|percent) (?:job|placement|guarantee|assured|selection|success|satisfaction)/i,
  /\b(?:guaranteed?|assured) (?:an? |the |your )?(?:job|placement|internship|selection|rank|ranking|result|marks|income|salary|saving)s?\b/i, /\b(?:job|placement|selection|rank|ranking|result) (?:is |are )?(?:guaranteed?|assured)\b/i,
];
const quoted = (s, i) => { const l = s.slice(0, i); return (l.match(/["“]/g) ?? []).length > (l.match(/”/g) ?? []).length && ((l.match(/"/g) ?? []).length % 2 === 1 || l.lastIndexOf("“") > l.lastIndexOf("”")); };

function words(list) {
  for (const p of list) for (const line of [...p.lines, p.meta("description") ?? "", decode(p.html.match(/<title>([^<]*)/)?.[1] ?? "")]) for (const s of line.split(/(?<=[.?!])\s+/)) {
    const hit = (rs) => rs.map((r) => s.match(r)).find((m) => m && !quoted(s, m.index)); // quoting a scam to warn about it is fine
    // "We do not promise a guaranteed job" and "Is a job guaranteed?" are honest; "hurry" never needs a "not".
    const m = hit(PRESSURE) ?? (/\b(?:no|not|nobody|never|cannot|avoid|beware|fake|scams?|false|without|refuse|if)\b|n['’]t\b|\?$/i.test(s) ? null : hit(PROMISE));
    if (m) bad(`Pressure wording or a promise nobody can keep: "${m[0]}". Reword it, or put it in quotes if the page warns about it`, p.path);
  }
}

function html(list) {
  if (!list.length) return;
  const own = (v) => url(v)?.origin === site?.origin;
  const canon = new Map(list.map((p) => [p.path, p]));
  for (const p of list) {
    if (/<[a-z][^>]*\sdata-placeholder\b/i.test(p.body)) bad("A placeholder note or sample label is still on the page (data-placeholder)", p.path);
    const note = p.lines.find((l) => /\bto confirm with anzeyl|until anzeyl\b|for anzeyl to (?:review|confirm)|^sample (?:syllabus|course|content)|placeholders? until/i.test(l));
    if (note) bad("A note meant for us is still on the page", `${p.path} ("${note.slice(0, 70)}")`);
    if (site && !notReal(site.hostname) && /https?:\/\/(?:localhost|127\.0\.0\.1|(?:www\.)?example\.com)/.test(p.html)) bad("The page contains a localhost or example.com address", p.path);
    if (p.canonical && !own(p.canonical)) bad("The canonical address is not on SITE_URL", `${p.path} (${p.canonical})`);
    const og = p.meta("og:url");
    if (og && !own(og)) bad("The og:url address is not on SITE_URL", `${p.path} (${og})`);
    if (p.noindex) continue;
    if (!p.canonical) bad("A page Google may list has no canonical address", p.path);
    else if (own(p.canonical) && url(p.canonical).pathname !== p.path) bad("The canonical address points at a different page", `${p.path} (${p.canonical})`);
    if (!own(p.meta("og:image"))) bad("A page Google may list has no share image on SITE_URL (og:image)", p.path);
    const h1 = (p.body.match(/<h1\b/g) ?? []).length;
    if (h1 !== 1) bad("A page Google may list must have exactly one main heading (h1)", `${p.path} (${h1})`);
    const d = (p.meta("description") ?? "").length;
    if (d < 70 || d > 155) bad("The description must be 70 to 155 characters", `${p.path} (${d})`);
  }
  const map = existsSync(join(out, "sitemap.xml")) ? readFileSync(join(out, "sitemap.xml"), "utf8") : "";
  const locs = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  if (!locs.length) bad("sitemap.xml is missing or empty.");
  for (const l of locs) {
    const p = canon.get(url(l)?.pathname);
    if (!own(l)) bad("A sitemap address is not on SITE_URL", l);
    else if (!p) bad("The sitemap lists a page that was not built", l);
    else if (p.noindex) bad("The sitemap lists a page that tells Google not to list it", l);
  }
  const listed = new Set(locs.map((l) => url(l)?.pathname));
  if (locs.length) for (const p of list) if (!p.noindex && !listed.has(p.path)) bad("A page Google may list is not in the sitemap", p.path);
}

if (mode !== "words") settings();
if (mode === "all") content();
if (mode !== "settings") { const list = pages(); words(list); if (mode === "all") html(list); }

if (problems.size) {
  console.error(`Not ready to go live: ${problems.size} problem${problems.size > 1 ? "s" : ""}.`);
  for (const [m, w] of problems) console.error(`- ${m}${w.length ? `:\n    ${w.slice(0, 40).join("\n    ")}${w.length > 40 ? `\n    and ${w.length - 40} more` : ""}` : ""}`);
  process.exit(1);
}
console.log(`launch check (${mode}): ok`);
