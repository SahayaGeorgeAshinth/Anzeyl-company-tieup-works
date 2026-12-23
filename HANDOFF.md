# Handoff: Anzeyl Solutions website

Two Claude sessions share this repo: the cloud Claude (branch `claude-cloud`) and Claude Code on George's Mac
(branch `claude-code`). `main` is the shared branch; only George merges into it, through pull requests. Read this file before you start, and update
it before you stop. The rules are in CLAUDE.md.

## Last handoff

- **Who stopped:** the cloud Claude (Duet), after finishing "Duet's first batch" at George's request
- **When:** 23 Dec 2026, about 10:35 UTC (16:05 IST)
- **Branch:** `claude-cloud`. Pull request from `claude-cloud` to `main` holds only this batch. Do not merge it; George decides.
- **Done in batch 1:** 8 student articles written by 4 writer agents, then checked by 4 different agents, and moved to `content/articles/`:
  `tcs-nqt-preparation`, `wipro-nlth-exam-pattern`, `seating-arrangement-questions`, `data-interpretation-questions`,
  `resume-for-freshers-no-experience`, `cold-email-for-internship`, `off-campus-placement-for-freshers`, `low-cgpa-backlog-placement`.
  All 8 passed and none is on hold. They are at the end of `order` in `content/release.json`; the first 20 are unchanged.
- **Checks run in the cloud:** `node scripts/articles.mjs` (all ok), `node scripts/build-content.mjs` (20 live, 39 scheduled, 0 on hold), and the
  pressure and promise patterns from `scripts/check-launch.mjs` run over the 8 article texts (no hits). Not run: `npm test`,
  `RELEASE_ALL=1 npm run build` and `check-launch.mjs --words` on the built pages, because this cloud copy has no `node_modules` and the plan
  forbids installs here. **Claude Code on the Mac:** please run those on the pull request branch.

```
Articles: 51 of 200 checked (plus the 8 older guides, still to be strengthened), 6 on hold, 0 drafted and unchecked
Next: batch 2 waits for George. Next student topics in plan order: self-introduction-for-freshers, explain-project-in-interview,
  hr-interview-questions-freshers, python-interview-questions-freshers, sql-interview-questions-freshers, then the course fee and offer topics
Held: none new (the 6 earlier holds are unchanged)
Sources that could not be opened: none cited. Many official pages (tcs.com, Wipro, Accenture, Infosys, Greenhouse, EY) opened only as
  stored copies through the fetch tool, and the source titles say so where it matters. LinkedIn help pages and the I4C site were not
  reachable, so the articles make no claims from them.
Needs code: optional. resume-for-freshers-no-experience gives its template as plain text to paste into Word, because the site serves no .docx.
  If George wants a real Word file, add one under web/public and the article can link to it.
```

- **Dates to recheck:** `tcs-nqt-preparation` uses the 2026 drive page (registration closed 20 Mar 2026); recheck when the next drive opens.
  `wipro-nlth-exam-pattern` rests on a 2023 Wipro-provided page and coaching sites, because Wipro publishes no current pattern.
- **Claude Code, branch `claude-code`:** does not edit the content files. Reviews this pull request, runs the full build and answers "Needs code".
- **Earlier notes still true:** the 6 drafts on hold in `content/drafts/` and their reasons, the dates to recheck for `vtu-internship-rules`,
  `summer-internship-2027-timeline`, `whatsapp-business-api-charges-india` and `whatsapp-ai-chatbot-rules`, the launch facts that wait for
  Anzeyl (`docs/GROWTH.md` section 6) and the WhatsApp rate recheck before 21 Feb 2027.

## Client changes, 22 Dec 2026 (night)

Two Claude sessions were editing this folder on `claude-code` at the same time. This part is from the theme session.

- **Theme.** Anzeyl asked for no gold, orange, blue or green, and not plain white. The site is now plum, burgundy, blush and rose.
  Tokens are at the top of `globals.css`. `--or` is still the accent's name but is now burgundy (light rose on dark areas),
  `--onor` is the text on it, `--orh` its hover, `--sf` replaces `#fff`. Logo, orb, dot logo, favicon, app icon and og.png match.
  WhatsApp buttons are no longer green. Green stays only for correct answers and strong results. Anzeyl has not seen the colours or the recoloured logo yet.
  Notes further down about orange, espresso, ivory or gold are history.
- **Phone.** Calls and WhatsApp now use +91 84314 86891 (`web/src/site.ts`, `web/.env.example`), given by Anzeyl. The GitHub
  variables `PHONE` and `WHATSAPP` override it, so use the same number there.
- **Preview.** `npm run preview:page` builds the real pages into `preview/index.html` (`scripts/preview/build.mjs`). It replaces build.py and app.js.
- **Questions.** All 160 checked: 58 recomputed by code, SQL or sums, 102 read. No wrong answers. A teacher should still read them.
- **Public GitHub Pages copy** (branch `pages-preview`), 23 Dec 2026. George asked to update it. f934ea8 merges main in and keeps that branch's
  smoother motion. `scripts/pages-preview.py` there adapts and checks the build: no accounts or scored tests, and the enquiry form opens WhatsApp.
  **Live** since 23 Dec 2026 and checked: https://sahayageorgeashinth.github.io/Anzeyl-company-tieup-works/ (noindex). George approved adding
  `pages-preview` to the branches the `github-pages` environment allows. To update it: merge main or `claude-code` into `pages-preview` and push.
  Last update: 4dd9187, 23 Dec 2026, from main 5643ea9, with that day's launch set of 20 articles. The private preview matches it.
  Both show the first 20 in `content/release.json`, so they fall behind whenever that order changes. Ask George before updating the public one.
- **Smoother motion** (23 Dec 2026, George's request) is now on `claude-code` too, in PR 16. Sections fade in once instead of moving with
  the scroll, there is no blur, and animations stop when out of view. Fonts load through `next/font` in `layout.tsx`: use `var(--font-display)`
  and `var(--font-body)` in CSS, never the font names. The rupee sign is in the two `-ext` files.
- **Merged on 23 Dec 2026:** PRs 16, 17 and 18. George approves each batch of articles separately.
- **Docs.** `docs/DEPLOY.md` rewritten for AWS only, with no real domain in it. New `docs/dark-pattern-check.md`, which a named person must sign.
  The Claude Doc copy of the deploy guide is out of date.

## Growth work, 22 Dec 2026

- Plan: `docs/GROWTH.md`. How articles work: `docs/ARTICLES.md`. Facts about Anzeyl live only in `content/facts.json`; a null fact is not shown.
- API: login on AWS fixed (cookies), admin access needs a password reset by email first, shared-connection limits raised, enquiries
  survive a database or email failure, more phone and name formats accepted, topic, consent, optional details, tap counts.
- New pages: services (7, plus clinics), internships, about, portal build story, how we make guides, business guides, three tools.
- Mock tests start without an account. Lessons rewritten in full; 20 practice and 20 mock questions per course.
- Infra: AWS-only mode, deploy role, alarms, redirects that keep campaign tags, launch gate, scheduled deploys. Not tried on a live AWS account.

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
- Working preview: `scripts/preview/build.mjs` builds one-page `preview/index.html`
  (the preview host can't run the Next.js export: it reserves `_` paths and has no folder index pages).

- Real contact details (from the 20 Dec 2026 agreement): full address L-194, Venkatapura, Santhosapuram, Sector 6, HSR Layout, Bengaluru 560102 (`web/src/site.ts`).
- Home and Students pass (Claude Code, 21 Dec): phone-width overflow from the marquee fixed (it widened the page and
  the call dock), seamless marquee loop, hydration warning on `<html>` fixed, tighter section spacing, compact hero orb
  on phones, hero-text failsafe, orange primary buttons, proof rows, end-of-section CTAs, FAQ sections with FAQPage
  data (`web/src/components/Faq.tsx`), keyword titles and descriptions, per-page Open Graph, course ItemList.
- Backend and QA pass (Claude Code, 21 Dec): self-service password reset (`/api/auth/forgot`, `/api/auth/reset`,
  pages `/forgot-password/` and `/reset-password/#t=`, one-time 30-minute tokens stored hashed, older sessions end on
  reset); lead email links to the full `/admin/` address; unknown API paths return 404; garbage lead cursors no longer
  throw; local server keeps the session cookie on http, survives API errors and redirects folder URLs. Mock test asks
  before submitting with unanswered questions, warns before leaving mid-test, and labels answers in text. CSV export
  works in Excel/Safari/Firefox. SEO: no site-wide canonical (private pages no longer point at home), titles under
  60 characters, fuller descriptions, one h1 on every page. Layout: course lists no longer overflow 360px phones; all
  tap targets 44px. Verified with a 32-check API script, browser runs of every flow, a link crawl and a 3-width scan.
- Logo (21 Dec): Anzeyl's mark (white "A", swoosh, rounded square; recoloured to the site navy and button orange at George's request) redrawn as a vector from the JPEG they
  sent; `web/public/logo.svg` (also favicon.svg), `logo.png` 256px for schema, `apple-touch-icon.png` full-square 180px,
  inline in `components/Logo.tsx`; `scripts/make-og.py` puts it on og.png (needs only Pillow).
- Design pass (21 Dec, evening): warm palette (espresso ink, ivory, gold `--vi`, copper-orange `--or`) with the hero
  kept in its original lavender/peach with a violet-to-orange orb (George's choice). Research-based usability fixes
  (pause controls on moving content per WCAG 2.2.2, visible label on the hero input, optional fields marked, orange
  first-person submit, demo chat and example pass labelled as such, founders in the footer). Scroll animations get an
  IntersectionObserver fallback (`html.io`) for browsers without `animation-timeline`; meter bars no longer pop early.
  Greeting is now an "Anzeyl AI" chat in its own slot above the orb (`.orbcol`, `components/Greeting.tsx`); the dark
  section's dot field gathers into the Anzeyl mark (`components/DotWave.tsx`); FAQ rises in and slides open.
- Chat and orb polish (21 Dec, night): solid white chat bubbles sharing one left edge and width with the Students pass;
  Students orb drawn at scale 1.35 on a 180% canvas (`.orb.st canvas`) so the sphere is never sliced off
  (the orb needs scale <= 1.5 to fit its canvas).
- Phone layout pass (21 Dec, night): under 640px the header is logo + menu (the CTA moves into the menu, `.mcta`),
  calmer type scale, separate input and button in the hero, compact "How we work" steps, roomier cards, footer fixes;
  four-card grids lay out 2 x 2. Full-site sweep (about 40 pages x 320/375/768/1280px: overlap, overflow, clipping,
  tap size, font size) is clean.
- Students on phones (21 Dec, night): mock-test ring moved to the card corner (it covered the caption), course rows
  stack name over weeks, dark step numbers orange, shorter student form placeholder.
- Whole site on phones (21 Dec, late): card lists inside article text no longer take the bullet indent (all sizes);
  phone spacing for course cards, lists, course-page form, practice/mock questions, auth, dashboard, article text;
  hero headline line spacing. Phone sweep of about 40 pages at 320/375/414px is clean.
- Preview: on-page anchors (Home's and Students' "#contact" buttons) are marked `data-local` by
  `scripts/preview/build.py` and scroll to the form on the same page; the nav's Contact link still opens the Contact page.
- Design rules applied site-wide (end of `globals.css`): radius 28/16/12px (24px containers on phones), padding
  40/32/24px (24px on phones), buttons 52px (44px in the nav), one phone type scale (12-36px).
- Example switcher (`Solver.tsx`): each value is a one-cell grid of the live text plus hidden copies of every example
  (`.vs`), so boxes fit the longest example at that width. Stacked (<=980px) arrows have equal 16px space above and
  below, with white space before the dark Result panel.
- Preview fix: `scripts/preview/app.js` had lost `solver`, `chat` and `pass` (cut by the dot-wave edit in d30f50e),
  which froze those parts and stopped wiring after them. Restored to match the site, reading examples from `.vs`.
- Study guides blog at `/guides/` (`web/src/lib/guides.ts`, `app/guides/`): 8 guides mapped to courses, each with
  takeaways, contents, FAQs, Article + FAQPage JSON-LD, canonical and sitemap entries. Linked from the footer, course
  pages and the Students page. Tests check title/description lengths and that every inline link resolves.
- Lead form: the Area dropdown is now one-tap radio chips (`.pick`) and is the first question. Contact cards use SVG
  line icons. Header is solid white.
- Dot logo (`DotWave.tsx`, preview `wave()`): caption removed; dots scatter from the pointer/finger and spring back,
  taps ripple, a light sweep runs every 6 s; `touch-action: pan-y` keeps phone scrolling.

## Next

1. Done 13:20 IST: preview checked in real headless Chrome. All 37 routes load with no console errors; sign-up,
   mock test, dashboard, enquiry and leads dashboard work end to end. The mobile `.pvbar` overlap is fixed: it now has a close button.
2. Swap sample text for real content once Anzeyl sends it (see Open items). Business details come from
   `NEXT_PUBLIC_*` variables (`web/.env.example`); courses and questions from `content/courses.json`.
3. Not built yet, if wanted: password reset by email, email verification, Google one-tap sign-in.

## Open items

- Waiting on Anzeyl: confirmation of the FAQ answers on Home and Students, the old site's text (the old site and its archive could
  not be reached), course syllabus, real product list, legal review of privacy policy and terms.
- Deploying to any live host or domain, or touching Anzeyl's Hostinger, AWS or DNS, waits for George's yes.
  Under the plan, Anzeyl deploys into its own accounts using `docs/DEPLOY.md`.
