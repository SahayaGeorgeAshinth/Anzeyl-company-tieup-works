#!/usr/bin/env python3
"""Public GitHub Pages copy of the site (.github/workflows/pages.yml). Only on the pages-preview branch.

  python3 scripts/pages-preview.py adapt   changes web/src for a host with no server. Run it on a throwaway copy or in CI,
                                           never on a checkout you want to commit from.
  python3 scripts/pages-preview.py check   checks web/out after the build.

The copy has no server, so accounts, the leads dashboard and scored tests are off, nothing is counted or stored, and the
enquiry form opens WhatsApp with the message filled in. Every edit below fails loudly if the code it expects has changed.
"""
import re
import sys
from pathlib import Path

BASE = "/Anzeyl-company-tieup-works"
WEB = Path(__file__).resolve().parent.parent / "web"
SRC = WEB / "src"


def edit(name, *pairs):
    p = WEB / name
    s = p.read_text()
    for old, new in pairs:
        assert old in s, f"{name}: {old[:70]}"
        s = s.replace(old, new)
    p.write_text(s)


def adapt():
    edit("next.config.ts", ('output: "export",', f'output: "export", basePath: "{BASE}",'))

    # Addresses Next.js does not prefix by itself.
    edit("src/app/layout.tsx", *[(f'"/{i}"', f'"{BASE}/{i}"') for i in ("favicon.svg", "logo.png", "apple-touch-icon.png")],
         ("<head>", '<head><meta name="robots" content="noindex,nofollow" />'), (" email: site.email,", ""))
    edit("src/components/HeroAsk.tsx", ('action="/contact/"', f'action="{BASE}/contact/"'))
    edit("src/lib/leadContext.ts", ('contact = "/contact/"', f'contact = "{BASE}/contact/"'))
    edit("src/components/Effects.tsx", ("waText(location.pathname)", f'waText(location.pathname.replace("{BASE}", ""))'))

    # Nothing is sent to the GitHub address: no counters and no API calls.
    edit("src/lib/visitor.ts", ("function count(type: string) {\n", "function count(type: string) {\n  if (type) return;\n"))
    edit("src/lib/api.ts", ("async function call<T>(path: string, init: Init): Promise<ApiResult<T>> {\n",
                            "async function call<T>(path: string, init: Init): Promise<ApiResult<T>> {\n"
                            '  if (path) return { ok: false, status: 400, error: "This is not available in the preview." };\n'))

    # Accounts, the dashboard and scored tests. The pages change, not the components, so the tests still type check.
    (SRC / "components/PreviewOff.tsx").write_text('''import type { ReactNode } from "react";
import Link from "next/link";
export function PreviewOff({ children, what = "Accounts and dashboards", main }: { children?: ReactNode; what?: string; main?: boolean }) {
  const H = main ? "h1" : "h2";
  return <><div className="formcard"><H>Website preview</H><p>{what} are not available in this preview. You can still read the lessons and try the practice questions.</p><Link className="btn pri" href="/practice/">Start practising</Link></div>{children}</>;
}
''')
    off = '"@/components/PreviewOff"'
    edit("src/app/login/page.tsx", ('{ AuthForm } from "@/components/AuthForm"', "{ PreviewOff } from " + off), ('<AuthForm mode="login" />', "<PreviewOff main />"))
    edit("src/app/signup/page.tsx", ('{ AuthForm } from "@/components/AuthForm"', "{ PreviewOff } from " + off), ('<AuthForm mode="signup" />', "<PreviewOff main />"))
    edit("src/app/forgot-password/page.tsx", ('{ ForgotForm } from "@/components/PasswordReset"', "{ PreviewOff } from " + off), ("<ForgotForm />", "<PreviewOff main />"))
    edit("src/app/reset-password/page.tsx", ('{ ResetForm } from "@/components/PasswordReset"', "{ PreviewOff } from " + off), ("<ResetForm />", "<PreviewOff main />"))
    edit("src/app/dashboard/page.tsx", ('{ Dashboard } from "@/components/Dashboard"', "{ PreviewOff } from " + off), ("<Dashboard />", "<PreviewOff />"))
    edit("src/app/admin/page.tsx", ('{ AdminLeads } from "@/components/AdminLeads"', "{ PreviewOff } from " + off), ("<AdminLeads replyTarget={target} />", "<PreviewOff />"))
    edit("src/app/mock-tests/[slug]/page.tsx", ('{ MockTest } from "@/components/MockTest"', "{ PreviewOff } from " + off),
         ("<MockTest slug={c.mock.slug} course={c.slug} minutes={c.mock.minutes} questions={c.mock.questions}>", '<PreviewOff what="Scored mock tests">'), ("</MockTest>", "</PreviewOff>"))
    edit("src/components/Practice.tsx", (" Log in if you want to save your progress.", " Progress lasts until you leave this page."))

    # The enquiry form writes the WhatsApp message. The visitor sends it from WhatsApp.
    edit("src/components/LeadForm.tsx",
         ("    const d = new FormData(f);\n    const body", "    if (f) { location.href = waLink(rescueText({ name: v.name, about: about || area, problem: v.problem, code: ctx.code })); return; }\n    const d = new FormData(f);\n    const body"),
         ('      <label className="check"><input type="checkbox" name="consentUpdates" /> <span>{UPDATES_TEXT}</span></label>\n', ""),
         ('      <label className="remember"><input type="checkbox" name="remember" /> Remember my first name on this device so the site can greet me</label>\n', ""),
         ('Your details are used only to reply to this enquiry, unless you tick the box above for updates. See our <a href="/privacy/">privacy policy</a>.',
          "This is a preview, so nothing is saved here. The button opens WhatsApp with your message, and you send it from there."),
         ('student ? "Send my enquiry" : "Get my free plan"', '"Continue on WhatsApp"'), ("PREFILL, UPDATES_TEXT, cleanTopic", "PREFILL, cleanTopic"))

    # No confirmed inbox yet, so WhatsApp stands in wherever a page shows the email address.
    edit("src/components/Contact.tsx", ('      <a href={`mailto:${site.email}`}><Ic k="mail" bg="var(--vi)" /><span>Email<small>{site.email}</small></span></a>\n', ""))
    edit("src/components/Footer.tsx", ("            <li><a href={`mailto:${site.email}`}>Email us</a></li>\n", ""))
    edit("src/app/privacy/page.tsx", ("Email <a href={`mailto:", "Write to <a href={`mailto:"))
    for page in ("privacy", "terms", "about", "how-we-make-guides"):
        p = SRC / f"app/{page}/page.tsx"
        s, n = re.subn(r"<a href=\{`mailto:\$\{site\.email\}[^`]*`\}>\{site\.email\}</a>", "<a href={`https://wa.me/${site.whatsapp}`}>{site.phone} on WhatsApp</a>", p.read_text())
        assert n, page
        p.write_text(s)
    left = [str(p.relative_to(WEB)) for p in SRC.rglob("*.tsx") if "site.email" in p.read_text()]
    assert not left, left


def check():
    root = WEB / "out"
    links, pages, problems = set(), 0, []
    for page in root.rglob("*.html"):
        pages += 1
        text = page.read_text().replace('rel="preconnect" href="/"', "")
        for bad in ('type="password"', "example.com", "mailto:", "9095558355"):
            if bad in text:
                problems.append(f"{page.relative_to(root)}: {bad}")
        if 'content="noindex,nofollow"' not in text:
            problems.append(f"{page.relative_to(root)}: can be listed by Google")
        links.update(re.findall(r'(?:href|src|action)="(/[^"]*)"', text))
    for link in links:
        dest = root / link.split("#")[0].split("?")[0][len(BASE) + 1:]
        if not link.startswith(BASE + "/") or not (dest / "index.html" if dest.is_dir() else dest).is_file():
            problems.append(f"broken link {link}")
    for name in ("demo-answers.json", "api"):
        if (root / name).exists():
            problems.append(name)
    print(pages, "pages,", len(links), "internal addresses,", len(problems), "problems")
    assert not problems, "\n".join(problems[:40])


{"adapt": adapt, "check": check}[sys.argv[1]]()
