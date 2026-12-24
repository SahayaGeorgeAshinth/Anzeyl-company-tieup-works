# Plan: 200 articles

For the cloud Claude (Duet), working on branch `claude-cloud`. Written 22 Dec 2026 by Claude Code on George's Mac.
George asked for 200 articles that bring project enquiries from businesses and internship enquiries from students,
written by several agents at once with Opus 5.6 at high effort in ultracode mode.

Read first: `CLAUDE.md`, `HANDOFF.md`, `docs/ARTICLES.md` (format and quality bar), `content/facts.json`, and
`docs/research/` (what people search for, and Google's rules).

## Where it stands

| Group | Articles | Work left |
|---|---|---|
| Live guides in `content/articles/` from before | 8 | Strengthen and re-check |
| New, checked and moved to `content/articles/` by 23 Dec | 43 | None |
| On hold in `content/drafts/` | 6 | The reason is in each file's `hold` |
| In `content/topics.json`, not written (skip `later`) | 47 (all student) | Write and check |
| New topics | 96 | Research, choose, write and check |

8 + 43 + 6 + 47 + 96 = 200.

## Who edits what

- Duet owns `content/articles/`, `content/drafts/`, `content/topics.json` and `content/release.json` until this plan is finished.
- Claude Code on the Mac does not touch those files in that time.
  It keeps the site code, API, infra and design.
- If an article needs a code change (a new block type, a broken page), write it under "Needs code" in HANDOFF.md.
- Start by merging `origin/main`, then `origin/claude-code`, into `claude-cloud`. Never push to the other branch or to main.

## Order of work

1. **Check the remaining drafts.** Done on 23 Dec 2026 by Claude Code on the Mac: 26 passed, 1 is on hold.
2. **Write the 14 business topics.** They are the closest to a project enquiry. Start with the cost articles and the WhatsApp ones.
   Claude Code on the Mac wrote all 14 on 23 Dec 2026, so Duet starts at step 3.
3. **Write the 55 student topics**, in this order: scam checks, finding an internship, placement tests, resume and job search,
   interviews, course fees and offers, then the AI, coding, data and project ones.
   Claude Code on the Mac wrote these eight on 23 Dec 2026, so Duet leaves them: `fake-internship-offer-letter-check`,
   `how-to-check-company-is-real-india`, `should-you-pay-for-an-internship`, `telegram-task-job-scam`, `aicte-internship-portal-guide`,
   `internship-in-bangalore-with-stipend`, `vtu-internship-rules`, `summer-internship-2027-timeline`. Duet starts with the placement tests.

   **Duet's first batch** (George's request, 23 Dec 2026). Claude Code on the Mac does not write these eight:
   `tcs-nqt-preparation`, `wipro-nlth-exam-pattern`, `seating-arrangement-questions`, `data-interpretation-questions`,
   `resume-for-freshers-no-experience`, `cold-email-for-internship`, `off-campus-placement-for-freshers`, `low-cgpa-backlog-placement`.
   - Before writing, push one commit to `claude-cloud` that says "Duet started batch 1", so the Mac can see it has begun.
   - Add the passed articles to the end of `order` in `content/release.json`. Leave the first 20 as they are.
   - Open one pull request from `claude-cloud` to `main` with only this batch. In its description list each article, its result
     (passed or on hold, and why), and the checks that were run. Then stop and wait: do not merge, deploy or start batch 2.
   **Duet's second batch** (George's request, 23 Dec 2026). Same steps as batch 1. Claude Code on the Mac does not write these eight:
   `self-introduction-for-freshers`, `explain-project-in-interview`, `hr-interview-questions-freshers`, `python-interview-questions-freshers`,
   `sql-interview-questions-freshers`, `machine-learning-course-fees-bangalore`, `placement-guarantee-courses`, `ctc-vs-in-hand-salary`.
   PR 19 (batch 1) is still open from `claude-cloud`, so this batch joins it instead of a second pull request from the same branch.
   **Duet's third batch** (George's request, 24 Dec 2026). Same steps as batch 2, in a new pull request. Claude Code on the Mac does not write these eight:
   `internship-for-first-and-second-year-students`, `virtual-internship-with-certificate`, `service-bond-for-freshers` (a lawyer must review it, so it
   will be held), `use-ai-without-plagiarism`, `ai-for-literature-review`, `generative-ai-roadmap`, `ai-jobs-for-freshers`, `ai-course-after-12th-without-maths`.
   Three topics that come earlier in the plan order were passed over, because their briefs need real runs in signed-in AI apps that the cloud can't do:
   `chatgpt-prompts-for-exam-preparation`, `ai-notes-from-pdf-and-lectures`, `ai-hallucination-examples`. They need someone with free ChatGPT, Gemini
   and similar accounts to run the prompts and save the outputs. Do not write them with made-up outputs.
   **Duet's fourth batch** (George's request, 24 Dec 2026). Same steps as batch 3, in a new pull request. Claude Code on the Mac does not write these eight:
   `free-government-ai-courses`, `will-ai-replace-software-engineers-india`, `learn-coding-with-ai`, `maths-for-machine-learning`,
   `git-and-github-for-beginners`, `python-vs-java-for-placements`, `dsa-questions-for-placement`, `rest-api-projects-for-beginners`.
   Three topics that come earlier in the plan order were passed over, because their briefs need real runs that the cloud machine can't do:
   `machine-learning-projects-for-beginners` needs public Indian datasets, and `rag-project-for-beginners` and `ai-agent-project-for-beginners` need a
   language model to run. The cloud's network settings block the dataset sites and the model host. Do not write them with made-up results.
4. **Strengthen the 8 older guides** to the same bar.
5. **Choose the 96 new topics** (next section), add them to `content/topics.json`, commit that, then write them.
6. **Editor's pass over everything**, then fill `order` in `content/release.json`.

## Choosing the 96 new topics

A topic gets in only if all five are true:

1. Someone really searches for it. Show it with autocomplete, "People also ask", forum questions or a results page that answers it.
   Never write down a search volume you did not see.
2. No article already answers it. One article per question: if two topics would show the same results page, merge them.
3. We can add something the pages ranking now lack: a filled example, a sum with its assumptions, a tested script, a comparison table.
4. It leads naturally to a service, a course, the internship page or a free tool on the site.
5. It can be sourced from pages an agent can open.

Suggested split. The examples are ideas to test, not decisions.

| Group | New | Ideas |
|---|---|---|
| Industry problems: distributors, factories, schools, logistics, real estate, restaurants, salons, workshops | 14 | Stock mismatch between van and godown, school fee reminders, job card tracking, tenant rent reminders |
| Replacing manual office work | 10 | Matching bank statements, GST return data from bills, attendance to payroll, approval by WhatsApp |
| AI for owners and teams | 8 | Checking AI answers before sending, which tasks not to give AI, a staff training plan for one week |
| Buying and running software | 8 | Reading a quote line by line, maintenance contracts, moving data out of an old system, backups |
| Websites and local search | 6 | Google Business Profile setup, a site in two languages, product pages, domain ownership |
| How to use AI for students, by task | 14 | Debugging, mock interviews, reports, presentations, timetable, English practice, each with its limits |
| Coding and web skills | 10 | React basics by building one thing, SQL window functions, APIs with Python, reading errors |
| Data and machine learning | 8 | Cleaning a messy file, choosing a chart, train and test split, model mistakes explained |
| Placement and aptitude | 10 | Time and work, percentages, coding rounds by company, group discussion |
| Internships and first job | 8 | First week, asking for a certificate, leave and stipend questions, switching from another branch |

If fewer than 96 pass the five tests, stop at the honest number and say so in HANDOFF.md. A thin article hurts the others:
Google treats many pages made mainly to rank as spam, whoever wrote them.

## How to run the agents

Work in groups. Each group is 4 writers with 3 articles each, then 4 different agents to check them. Commit and push after
every group, so a usage limit never costs more than one group.

**Writer.** Search the query and open the 3 to 5 pages ranking now. Note what they miss. Open every source you cite.
Run every script and show its real output. Save to `content/drafts/<slug>.json`. Finish one article before starting the next.

**Checker (never the writer).** Assume mistakes are there. Open every source and compare it with the claim. Redo every sum with a
script. Run every code sample. Solve every question without looking at the answer. Remove claims about Anzeyl that are not in
`content/facts.json`, promises, pressure and padding. Fix the file directly. Report which sources could not be opened.

**Move it** to `content/articles/` only when the checker passes it and this prints ok:

```
node scripts/articles.mjs --dir content/drafts <slug>
```

**Hold it** (set `hold` with the reason) when a lawyer, a chartered accountant, Anzeyl or a test that was not run must clear it.
A held article still counts as written, but list it for George.

**Editor**, every 40 articles: compare them all with a script. Look for two articles with different figures for the same fact,
repeated openings, reused examples, near-duplicates and articles with fewer than two links to them.

## Rules that must not slip

- Honest persuasion only. No fake reviews, clients, results, scarcity, countdowns or job promises. Say when the reader does not need us.
- Never state the internship fee, stipend or open roles. Anzeyl has not given them.
- Never type the domain, phone number or email. The site adds them.
- UPI: NPCI put off the new merchant fee on 13 Oct 2026 with no new date. Look again before writing about UPI charges.
- Prices, exam patterns and laws change. Put the date checked in the source title.
- The launch check fails on pressure wording such as "only 5 left", even inside a sample table.
- "We tested" or "we built" only when it is true. Leave the 6 topics marked `later` alone, because they need real tests.
- No package installs in the repo. If a script needs a library that is missing, use a separate environment or hold the article.

## Before each push

```
node scripts/articles.mjs
npm test
RELEASE_ALL=1 npm run build
node scripts/check-launch.mjs --words
```

`npm run build` on its own afterwards, so nothing built with `RELEASE_ALL` is left behind.

## Release order

`order` in `content/release.json` must list every article in `content/articles/` once there are more than 20, with the
8 older guides first, then the ones closest to an enquiry, mixing business and student. Add later articles at the end and never move
one that is live. Leave `launchDate` as null.

20 go live on the first day and 3 a week after that, so 200 would take about 60 weeks. That is safe for a new site. George can raise
`perWeek` to 5 (about 36 weeks) after two months if Search Console shows the articles being indexed. Do not change it yourself.

## Reporting back

After every group, push and update "Articles" in HANDOFF.md on `claude-cloud`:

```
Articles: <checked> of 200 checked, <held> on hold, <drafted> drafted and unchecked
Next: <exact next slugs>
Held: <slug and reason>
Sources that could not be opened: <slug and link>
Needs code: <anything for Claude Code>
```

Open one new pull request from `claude-cloud` to `main` for each batch, holding only that batch. When everything is done, put
**ARTICLES FINISHED** as the first line of the pull request description. Claude Code looks for that line, then reviews a
sample, runs the full build and tells George. Never merge or deploy: George decides.
