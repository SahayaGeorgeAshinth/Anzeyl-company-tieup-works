# Handoff: Anzeyl Solutions website

Two Claude sessions share this repo: the cloud Claude (branch `claude-cloud`) and Claude Code on George's Mac
(branch `claude-code`). `main` is the shared, working branch. Read this file before you start, and update
it before you stop. The rules are in CLAUDE.md.

## Last handoff

- **Who stopped:** cloud Claude (project thread)
- **When:** 21 Dec 2026, 07:50 UTC (13:20 IST)
- **Branch and commit:** `claude-cloud`, this commit on top of `main` 620937e. Nothing unfinished.
- **Exact next step:** small fix in the preview: on phones the "Preview" label (`.pvbar`) covers the internship
  pass card on the Students page. Move it to the top on narrow screens or make it closable, rebuild with
  `python3 scripts/preview/build.py`, update the preview artifact.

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

## Next

1. Done 13:20 IST: preview checked in real headless Chrome. All 37 routes load with no console errors; sign-up,
   mock test, dashboard, enquiry and leads dashboard work end to end. Only issue: the `.pvbar` overlap above.
2. Swap sample text for real content once Anzeyl sends it (see Open items). Business details come from
   `NEXT_PUBLIC_*` variables (`web/.env.example`); courses and questions from `content/courses.json`.
3. Not built yet, if wanted: password reset by email, email verification, Google one-tap sign-in.

## Open items

- Waiting on Anzeyl: real phone and WhatsApp numbers, the old site's text (the old site and its archive could
  not be reached), course syllabus, real product list, legal review of privacy policy and terms.
- Deploying to any live host or domain, or touching Anzeyl's Hostinger, AWS or DNS, waits for George's yes.
  Under the plan, Anzeyl deploys into its own accounts using `docs/DEPLOY.md`.
