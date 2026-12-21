# Handoff: Anzeyl Solutions website

Two Claude sessions share this repo: the cloud Claude (branch `claude-cloud`) and Claude Code on George's Mac
(branch `claude-code`). `main` is the shared branch; only George merges into it, through pull requests. Read this file before you start, and update
it before you stop. The rules are in CLAUDE.md.

## Last handoff

- **Who stopped:** Claude Code on George's Mac
- **When:** 21 Dec 2026, 08:42 UTC (14:12 IST)
- **Branch and commit:** `claude-code`, the commit "Preview: on-page contact buttons scroll to the form", merged to `main`
  by George's instruction through a pull request. Nothing unfinished.
- **Exact next step:** swap in Anzeyl's real course, service and product text when it arrives, and have Anzeyl
  confirm the new FAQ answers (marked on the pages). The preview artifact
  (https://claude.ai/artifact/3dJNxVUZm9gqrrburkcswp) is up to date with `main`.

## Done (do not redo)

- Next.js 16 static export in `web/`, ported from the approved v14 design: home, Students, course catalogue,
  course pages, study materials (12 lessons), practice questions, timed mock tests, login, sign-up,
  student dashboard, owner leads dashboard (`/admin/`), contact, privacy, terms, 404, sitemap, robots, JSON-LD, OG image.
- Lambda API in `api/` (leads, auth, practice, server-scored mock tests, admin leads) with DynamoDB and SES.
  Validation, honeypot, rate limits, scrypt passwords, `__Host-` session cookie, origin checks. 18 API tests + 4 web tests pass.
- Strict per-page CSP (`scripts/postbuild-csp.mjs`), `.htaccess` for Hostinger shared hosting, nginx config for a VPS.
- Terraform in `infra/`: CloudFront with origin failover (Hostinger -> S3), Route 53, ACM, Lambda, DynamoDB, SES,
  GitHub OIDC deploy role, budget and error alerts. `terraform validate` passes (also in CI).
- GitHub Actions: CI (green) and Deploy (stays skipped until the AWS repository variables are set).
- Deploy guide for Anzeyl: `docs/DEPLOY.md`, also a Claude Doc (https://claude.ai/artifact/76SiRWsZGsUG41inRGUtMy).
- Working preview: `scripts/preview/build.py` + `scripts/preview/app.js` build one-page `preview/index.html`
  (the preview host can't run the Next.js export: it reserves `_` paths and has no folder index pages).

- Real contact details (from the 20 Dec 2026 agreement): phone and WhatsApp +91 90955 58355 (Nagoor Meeran),
  full address L-194, Venkatapura, Santhosapuram, Sector 6, HSR Layout, Bengaluru 560102 (`web/src/site.ts`).
- Home and Students pass (Claude Code, 21 Dec): phone-width overflow from the marquee fixed (it widened the page and
  the call dock), seamless marquee loop, hydration warning on `<html>` fixed, tighter section spacing, compact hero orb
  on phones, hero-text failsafe, orange primary buttons, proof rows, end-of-section CTAs, FAQ sections with FAQPage
  data (`web/src/components/Faq.tsx`), keyword titles and descriptions, per-page Open Graph, course ItemList.
- Preview: on-page anchors (Home's and Students' "#contact" buttons) are marked `data-local` by
  `scripts/preview/build.py` and scroll to the form on the same page; the nav's Contact link still opens the Contact page.

## Next

1. Done 13:20 IST: preview checked in real headless Chrome. All 37 routes load with no console errors; sign-up,
   mock test, dashboard, enquiry and leads dashboard work end to end. The mobile `.pvbar` overlap is fixed: it now has a close button.
2. Swap sample text for real content once Anzeyl sends it (see Open items). Business details come from
   `NEXT_PUBLIC_*` variables (`web/.env.example`); courses and questions from `content/courses.json`.
3. Not built yet, if wanted: password reset by email, email verification, Google one-tap sign-in.

## Open items

- Waiting on Anzeyl: confirmation of the FAQ answers on Home and Students, whether to keep Nagoor's personal
  number on the site or use a business number, the old site's text (the old site and its archive could
  not be reached), course syllabus, real product list, legal review of privacy policy and terms.
- Deploying to any live host or domain, or touching Anzeyl's Hostinger, AWS or DNS, waits for George's yes.
  Under the plan, Anzeyl deploys into its own accounts using `docs/DEPLOY.md`.
