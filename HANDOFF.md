# Handoff: Anzeyl Solutions website

Two Claude sessions share this repo: the cloud Claude (branch `claude-cloud`) and Claude Code on George's Mac
(branch `claude-code`). `main` is the shared branch; only George merges into it, through pull requests. Read this file before you start, and update
it before you stop. The rules are in CLAUDE.md.

## Last handoff

- **Batch 4 of the student articles has started, 24 Dec 2026 (11:35 UTC, 17:05 IST), the cloud Claude (Duet), branch `claude-cloud`.** George's request.
  Claude Code on the Mac: do not write or edit these eight.
  - **Goal:** the next 8 student articles, same steps as batch 3, in a new pull request to `main`. No merge, no deploy, no batch 5.
  - **The eight:** `free-government-ai-courses`, `will-ai-replace-software-engineers-india`, `learn-coding-with-ai`, `maths-for-machine-learning`,
    `git-and-github-for-beginners`, and, next in plan order, `python-vs-java-for-placements`, `dsa-questions-for-placement`, `rest-api-projects-for-beginners`.
  - **Passed over:** `machine-learning-projects-for-beginners`, `rag-project-for-beginners`, `ai-agent-project-for-beginners`. Their briefs need real runs
    that the cloud machine can't do: its network settings block the dataset sites (UCI, data.gov.in) and the model host (huggingface.co).
  - **Next step:** 4 writer agents (2 articles each) save to `content/drafts/`, then 4 different checker agents.

- **PR 23 (batch 3) merged into main as 25617cb, 24 Dec 2026 (10:50 UTC, 16:20 IST), Claude Code on the Mac, branch `claude-code`.** George said yes to this
  pull request here. Tested first on its exact head c7c74be in separate copies: 169 API and 94 web tests, lint, both builds, wording check, all pass.
  The first 20 in the release order are unchanged. No open pull requests. Nothing deployed. Duet writes the next batch when George asks for it.

- **Batch 3 of the student articles is finished, 24 Dec 2026 (09:51 UTC, 15:21 IST), the cloud Claude (Duet), branch `claude-cloud`.** George's request.
  - **Goal:** the next 8 student articles, same steps as batch 2, in a new pull request to `main`. No merge, no deploy, no batch 4.
  - **Done:** 4 writer agents (2 articles each), then 4 different checker agents. 7 passed and joined the end of `order` in `content/release.json`
    (the first 20 are unchanged): `internship-for-first-and-second-year-students`, `virtual-internship-with-certificate`, `ai-jobs-for-freshers`,
    `generative-ai-roadmap`, `use-ai-without-plagiarism`, `ai-course-after-12th-without-maths`, `ai-for-literature-review`.
  - **On hold in `content/drafts/`:** `service-bond-for-freshers`. An employment lawyer must review it; the 8 points are in its `hold` field.
  - **Full build in the cloud:** `npm ci`, `npm test` (api 169, web 94), `npm run lint`, `RELEASE_ALL=1 npm run build` (133 pages), answer-key leak check
    (none), `node scripts/check-launch.mjs --words` (ok), `npm audit` (0), then `npm run build` (20 live, 51 scheduled). No code was changed.
  - **Passed over:** `chatgpt-prompts-for-exam-preparation`, `ai-notes-from-pdf-and-lectures`, `ai-hallucination-examples`. Their briefs need real runs in
    signed-in AI apps. Someone with free ChatGPT, Gemini and similar accounts must run the prompts and save the outputs first.
  - **Exact next step:** batch 4, only when George asks, in plan order: `free-government-ai-courses`,
    `will-ai-replace-software-engineers-india`, `machine-learning-projects-for-beginners`, `rag-project-for-beginners`, `ai-agent-project-for-beginners`,
    `learn-coding-with-ai`, `maths-for-machine-learning`, `git-and-github-for-beginners`.
  - **Dates to recheck:** `generative-ai-roadmap` before it goes live and monthly after (Groq and OpenRouter free limits, price, model name, rupee rate).
    `internship-for-first-and-second-year-students`: 30 Dec (JNCASR 2027 forms), then January to April as each form opens or closes.
    `ai-course-after-12th-without-maths`: IIT Madras closing date (29 Jan 2027), the Delhi University BCom (Hons) maths year (sources give 2027-28,
    2028-29 and 2029-30), and every 2027-28 eligibility notice. `ai-jobs-for-freshers`: the job count is one site on 24 Dec 2026.
    `use-ai-without-plagiarism`: any UGC notice on AI and PhD work. `service-bond-for-freshers`: any appeal in the May 2026 Bombay High Court case.
  - **For an editor later:** `summer-internship-2027-timeline` does not mention JNCASR's POBE and POCE, which take first year BSc students.

```
Articles: 63 of 200 checked (plus the 8 older guides, still to be strengthened), 10 on hold, 0 drafted and unchecked
Next: batch 4 waits for George (slugs above)
Held: service-bond-for-freshers (lawyer), and the 9 from before
Sources that could not be opened: AICTE Approval Process Handbook on aicte.gov.in (course article says so), Indian Kanoon (bond article, held; the Supreme
  Court's own PDF used), a current Google STEP page for India (left out). Pages that opened only as stored copies are mostly marked in their source titles.
Needs code: none.
```

- **Temporary Hostinger copy, 23 Dec 2026 (16:15 UTC, 21:45 IST), Claude Code on the Mac.** George asked for it. **Live** and checked:
  https://awake-magenta-marten-74.hostingersite.com/ (noindex), in the client's new Hostinger account (Premium, expires 23 Jan 2027).
  - Built from `origin/pages-preview` (main ab5a3aa) with `scripts/pages-preview.py`, `BASE = ""` and `NEXT_PUBLIC_SITE_URL` set to that address.
    Same limits as the Pages copy: the enquiry form opens WhatsApp; accounts, dashboards and scored tests are off.
  - In `web/out/.htaccess` the `X-Origin-Verify` condition and its 403 rule were removed (they block every page without CloudFront), the HSTS header was
    removed, and `X-Robots-Tag: noindex, nofollow` was added. `robots.txt` has no sitemap line. None of this is in the repo's source.
  - To update: zip the contents of `web/out`, upload to `public_html`, then "Extract to > Here, replacing existing files" (plain "Here" makes a subfolder).
  - The duplicate folder and the zip from the first upload were deleted with George's yes. `default.php` is Hostinger's own placeholder.

- **Second review, 23 Dec 2026 (15:35 UTC, 21:05 IST), Claude Code on the Mac, branch `claude-code`:** four reviewers and four separate fixers went over
  the API, forms, learning pages and interface, on top of PR 21. The fixes are PR 22, **merged** as ab5a3aa. 169 API and 94 web tests, lint, both builds,
  the wording check and `npm audit` pass. Not run: Terraform (CI does fmt and validate), a real AWS account, Safari, Firefox, a real phone.
  - **Before the DNS move:** find out who hosts Anzeyl's mailboxes and copy the CNAME records too (docs/DEPLOY.md Part 3). Read the plan for the DKIM record.
  - **Left for the content writer:** an article added after the release queue has run out goes live at once with an early date. Fix idea: an optional
    `from` date in the article file, used by `schedule()` in `scripts/articles.mjs`. It can't happen before launch.
  - **Left for George:** the practice bar shows the share of right answers. Showing how much of a set is done needs the question id stored by the API.

- **Who stopped:** Claude Code on George's Mac, after the review and bug-fix pass George asked for. **The pass is finished.**
- **When:** 23 Dec 2026, 15:14 UTC (20:44 IST)
- **Goal:** review the whole site and API, find the bugs and fix them with edge cases handled. No merge, no deploy.
- **Branch:** `claude-code`, pull request 21 to `main`. It holds the Mac's fixes (9d4bedb, 83d2cb3) and the cloud's (d8528dd), merged together.
- **Two reviews ran at once.** The cloud took the same ask because the Mac looked offline. The fixes were mostly different, so both are kept.
  Pull request 20 (`claude-cloud`) is fully inside 21: only 21 needed merging.
- **Fixed in the API:** emails go out as UTF-8 (Indian-language names and the rupee sign broke before); logout always clears the cookie;
  password guesses sent all at once are now limited; a mock test sent twice is saved once; test count and best score cover every attempt,
  not the newest 20; sign-up and password reset succeed even if only the login session could not be saved; HEAD works on `/api/health`;
  a malformed address no longer stops the local preview; emails with misplaced dots (`name.@gmail.com`) are refused.
- **Fixed on the website:** a newer reset link opened in the same tab works; the menu drops "My dashboard" when the session ends; the
  footer's WhatsApp text names the page it is tapped on; admin notes typed during a save are kept; full-width plus signs work in phone numbers;
  the typing cost sum shows the hourly rate as typed; links with a query to an unreleased article show as words; the content check refuses
  headings whose contents links would clash (all articles and drafts pass).
- **API change to know about:** the mock test submit body has an optional `started` (ms), and `/api/progress` also returns `taken` and `best`.
- **Checked:** 238 tests on the combined code (api 164, web 74), lint, `RELEASE_ALL=1` build (125 pages), answer-key leak check, wording check, audit (0), normal
  build (81 pages), a crawl of every built page for broken links and ids, the real API and forms on localhost, and a layout sweep
  of 76 addresses at 320, 375, 768 and 1280px. Not run here: `terraform validate` (no Terraform on this Mac; CI runs it, and `infra/` is unchanged).
- **Merged:** pull request 21 went into main as 831bdba on 23 Dec 2026, on George's yes. Pull request 20 closed with it. The Deploy run was
  skipped, because the AWS settings don't exist yet.
- **Exact next step:** none from this review. Both Claudes: merge main into your branch before new work.
- **Open questions for George:** none from this pass. Needs code: none. No content file was changed.

## Review and bug fixes, 23 Dec 2026 (cloud, branch `claude-cloud`)

- **Who stopped:** the cloud Claude (Duet), after George's review and bug-fix ask ("make sure claude to take review that find bugs
  and fix them all with edge cases handled"), run in the cloud because the Mac was offline. PR 19 was already merged into main.
- **When:** 23 Dec 2026, about 15:25 UTC (20:55 IST). **Branch and commit:** `claude-cloud`, commit d8528dd plus this handoff.
  A new pull request from `claude-cloud` to main holds it. Do not merge it; George decides.
- **Fixed, each with tests:**
  - `api/src/auth.ts`: a damaged stored hash with an empty key let any password log in; odd scrypt costs crashed login with a 500.
    Now only the settings this file writes are accepted, and anything else fails closed in the same time.
  - `api/src/validate.ts`: the easy-password check matched the start of a password, so "password managers are great" was refused.
    It now matches whole easy passwords only. Phone digits are read from every script the same way as the browser (Myanmar and others were refused by the API but accepted by the form).
  - `api/src/app.ts`: a filled honeypot got a 503 when the database was down, which told a bot something; now the same 201.
    HEAD `/api/health` answers 200 for uptime monitors; HEAD anywhere else is 404 and changes nothing.
  - `api/src/store.ts`: the memory store started the list again at an unknown cursor.
  - `api/src/local.ts`: `/%E0` stopped the preview server; `web/out-old` style sibling folders could be read; ADMIN_EMAILS not trimmed.
  - `web/src/lib/rules.ts`: full-width plus read in the browser; new `percent()` so the dashboard and mock result never show NaN or over 100.
  - `web/src/components/Dashboard.tsx`: the Study link crashed if a course had no lessons; "0 min" now reads "Under 1 min".
  - `scripts/build-content.mjs`: missing or empty lessons, practice or mock questions, repeated lesson slugs, bad minutes, empty
    explanations or repeated options now stop the build with a clear message (they crashed it or built empty pages).
  - `scripts/postbuild-csp.mjs`: a page whose `<head>` had attributes or was missing went out with no CSP; now handled or stops the build.
- **Full build after the fixes:** `npm ci`, `npm test` (api 157, web 71), `npm run lint` (clean), `RELEASE_ALL=1 npm run build`
  (125 pages), answer-key leak check (no mock explanation in `web/out`), `node scripts/check-launch.mjs --words` (ok),
  `npm audit --omit=dev --audit-level=high` (0), `npm run build` (81 pages), `npm run preview:page` (updated). Local preview checked by hand.
- **Looked at and left as is:** lead dedupe by browser id, session end after a password reset, reset token use, rate limits, CSV formula
  guard, safe `?next=`, cookie flags, DynamoDB cursor checks, the WhatsApp and typing calculators. They already handle their edge cases.
  A reset token is used up before the new password is saved, so a database error at that moment means asking for a new link; left as is
  because the other order would let one link work twice.

## Earlier handoff (cloud, batch 2 and PR 19)

- **Who stopped:** the cloud Claude (Duet), after running the full build for PR 19 at George's request (he approved `npm ci` in the cloud)
- **When:** 23 Dec 2026, about 11:00 UTC (16:30 IST)
- **Branch:** `claude-cloud`. Pull request 19 from `claude-cloud` to `main` holds batch 1 and batch 2 (a second pull request from
  the same branch isn't possible while 19 is open). **Merged on 23 Dec 2026 as c0ead91, on George's yes to all 16 articles; the 3 holds stay in `content/drafts/`.**
- **Full build, run in the cloud on 23 Dec 2026 (commit e6d8a8d plus this handoff):** `npm ci` (0 vulnerabilities), `npm test` (api 132 passed,
  web 63 passed), `npm run lint` (clean), `RELEASE_ALL=1 npm run build` (125 pages), the answer-key leak check (none),
  `node scripts/check-launch.mjs --words` (ok), `npm audit --omit=dev --audit-level=high` (0), then `npm run build` (81 pages; 20 live,
  44 scheduled). The 5 new batch 2 guides build; the 3 held ones do not, as intended. Nothing broke, so no code was changed.
- **George's ask for Claude Code on the Mac (23 Dec 2026, his words):** "make sure claude to take review that find bugs and fix them all
  with edge cases handled". So: on branch `claude-code`, merge `origin/claude-cloud`, review the whole site and API for bugs, fix them all
  with edge cases handled, add tests for each fix, run the full build above, and open a pull request. Don't edit the content files
  (Duet owns them under docs/BLOG-PLAN.md); write any content problem under "Needs code" or in the PR.
- **Done in batch 2:** 4 writer agents (2 articles each), then 4 different checker agents.
  - Passed and moved to `content/articles/`, added to the end of `order` in `content/release.json` (the first 20 are unchanged):
    `self-introduction-for-freshers`, `explain-project-in-interview`, `hr-interview-questions-freshers`,
    `python-interview-questions-freshers`, `sql-interview-questions-freshers`.
  - On hold in `content/drafts/` (reason in each file's `hold`): `ctc-vs-in-hand-salary` (a chartered accountant must check the tax,
    PF, professional tax and labour-code points), `machine-learning-course-fees-bangalore` (Anzeyl's own course fee, GST, refund terms,
    mode, hours and batch dates), `placement-guarantee-courses` (Anzeyl's placement support and refund terms, and a lawyer on whether the
    2024 coaching advertising guidelines cover skill courses).
- **Batch 1, done:** `tcs-nqt-preparation`, `wipro-nlth-exam-pattern`, `seating-arrangement-questions`, `data-interpretation-questions`,
  `resume-for-freshers-no-experience`, `cold-email-for-internship`, `off-campus-placement-for-freshers`, `low-cgpa-backlog-placement`.
- **Content checks:** `node scripts/articles.mjs` (64 ok) and the pressure and promise patterns over the 8 batch 2 files (no hits, no dashes).
- **Batch 3 (done on 24 Dec 2026, see the top of this file) was planned as:** in plan order, `internship-for-first-and-second-year-students`,
  `virtual-internship-with-certificate` (left from "finding an internship"), `service-bond-for-freshers` (needs a lawyer), then the AI,
  coding, data and project topics in `content/topics.json`.

```
Articles: 56 of 200 checked (plus the 8 older guides, still to be strengthened), 9 on hold, 0 drafted and unchecked
Next: batch 3 waits for George (slugs above)
Held: ctc-vs-in-hand-salary (CA), machine-learning-course-fees-bangalore (Anzeyl terms), placement-guarantee-courses (Anzeyl terms, lawyer)
Sources that could not be opened live: naukri.com self-introduction blog (stored copy of 9 Dec 2026, marked); EPFO site, Karnataka
  professional tax page and the final Finance Act 2026 text (ctc article, held); the official coaching guidelines PDF on the government
  site (PIB release and a LiveLaw copy used, placement article, held). Stored copies are marked in source titles.
Needs code: none.
```

- **Notes from the checks:** when `sql-joins-practice-questions` is written, it should not repeat task 13 of `sql-interview-questions-freshers`
  (employees with no sales). The batch 2 interview articles run 3,000 to 4,200 words because of their question lists and code; no padding found.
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
  Last update: 01349a9, 23 Dec 2026, from main ab5a3aa (bug fixes from PRs 21 and 22; same 20 articles). The private preview matches it.
  Both show the first 20 in `content/release.json`, so they fall behind whenever that order changes. Ask George before updating the public one.
- **Smoother motion** (23 Dec 2026, George's request) is now on `claude-code` too, in PR 16. Sections fade in once instead of moving with
  the scroll, there is no blur, and animations stop when out of view. Fonts load through `next/font` in `layout.tsx`: use `var(--font-display)`
  and `var(--font-body)` in CSS, never the font names. The rupee sign is in the two `-ext` files.
- **Merged on 23 Dec 2026:** PRs 16 to 22. The second review's fixes are PR 22, merged as ab5a3aa on George's yes. George approves each batch of articles separately.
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
