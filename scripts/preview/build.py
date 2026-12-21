"""Builds a one-page clickable preview (preview/index.html) from the Next.js export in web/out.
Each page's <main> becomes a <template>; scripts/preview/app.js routes between them on the URL hash.
Run after `npm run build`:  python3 scripts/preview/build.py"""
import json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
out = root / "web/out"
dest = root / "preview"
dest.mkdir(exist_ok=True)

css = next((out / "_next/static/chunks").glob("*.css")).read_text()
css = re.sub(r"@font-face\{[^}]*\}", "", css)  # Google Fonts link below serves the same families

def route_name(rel):
    p = rel.strip("/")
    return p.replace("/", "-") if p else "home"

def fix_href(m):
    h = m.group(1)
    if h.startswith("/_next") or h.startswith("/favicon") or h.startswith("//"): return m.group(0)
    path, _, frag = h.partition("#")
    path = path.split("?")[0]
    name = route_name(path)
    target = frag if frag else name
    return f'href="#{target}"'

pages, titles = {}, {}
for f in sorted(out.rglob("index.html")):
    rel = "/" + str(f.parent.relative_to(out)).replace(".", "") + "/"
    rel = rel.replace("//", "/")
    if rel.startswith("/_not-found") or rel.startswith("/404"): continue
    html = f.read_text()
    mm = re.search(r'<main id="main">(.*)</main>', html, re.S)
    body = mm.group(1)
    body = re.sub(r"<script[\s\S]*?</script>", "", body)
    body = re.sub(r"<!--\$-->|<!--/\$-->|<!-- -->", "", body)
    # Links that were on-page anchors in the real site ("#contact" on Home) keep that meaning:
    # app.js scrolls to the section on the current page instead of routing to a page of the same name.
    body = re.sub(r'href="#([^"]+)"', r'href="#\1" data-local=""', body)
    body = re.sub(r'href="(/[^"]*)"', fix_href, body)
    name = route_name(rel)
    pages[name] = body
    t = re.search(r"<title>(.*?)</title>", html).group(1)
    titles[name] = re.sub(r"&#x27;", "'", re.sub(r"&amp;", "&", t))

home = (out / "index.html").read_text()
nav = re.search(r"(<nav aria-label=\"Main\">.*?</nav>)", home, re.S).group(1)
footer = re.search(r"(<footer>.*?</footer>)", home, re.S).group(1)
dock = re.search(r'(<div class="dock".*?</div>)', home, re.S).group(1)
chrome = "\n".join(re.sub(r'href="(/[^"]*)"', fix_href, x) for x in (nav, footer, dock))

data = json.loads((root / "content/courses.json").read_text())  # preview scores in the browser, so it needs the answers
app = (root / "scripts/preview/app.js").read_text()
desc = ("A clickable preview of the rebuilt Anzeyl Solutions website: the company home page with an animated particle orb and a "
        "problem-to-AI solver, a Students page, and a learning portal with courses, study materials, practice questions, timed "
        "mock tests, sign-up, a student dashboard and an owner leads dashboard. Accounts and enquiries stay in this browser.")
templates = "\n".join(f'<template id="r-{n}">{b}</template>' for n, b in pages.items())
doc = f"""<!DOCTYPE html>
<html lang="en-IN" class="js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anzeyl website: working preview</title>
<meta name="claude:search" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}
.pvbar{{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:70;padding:10px 16px;border-radius:999px;background:var(--ink);color:#fff;font:500 13px/1.3 "IBM Plex Sans",sans-serif;box-shadow:0 12px 30px -12px rgba(22,19,43,.5);max-width:calc(100% - 24px);text-align:center}}
.pvbar{{display:flex;align-items:center;gap:6px;padding-right:6px}}.pvbar button{{flex:none;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font:600 16px/1 sans-serif;cursor:pointer}}.pvbar[hidden]{{display:none}}
@media(max-width:640px){{.pvbar{{bottom:92px;font-size:12px}}}}
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{chrome.split('<footer>')[0]}
<main id="main"></main>
<footer>{chrome.split('<footer>')[1]}
<p class="pvbar" id="pvbar"><span>Preview: accounts, scores and enquiries stay in this browser.</span><button type="button" aria-label="Hide this note">&times;</button></p>
{templates}
<script type="application/json" id="data">{json.dumps(data).replace("</", "<\\/")}</script>
<script type="application/json" id="routes">{json.dumps(titles)}</script>
<script>
{app}
</script>
</body>
</html>
"""
(dest / "index.html").write_text(doc)
print(f"preview: {len(pages)} pages, {len(doc)//1024} KB -> {dest/'index.html'}")
