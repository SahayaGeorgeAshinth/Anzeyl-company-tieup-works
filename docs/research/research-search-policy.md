# Search policy research for the Anzeyl site (as of 22 Dec 2026)

Method: pages below were opened directly on 22 Dec 2026 (Google docs show a "last updated" date, given in brackets). "Judgement" marks my advice, not a published rule. SERPs and competitors were not checked in this task.

## 0. What changed recently (old SEO advice is wrong on these)

- FAQ rich results are dead. Not shown since 7 May 2026; docs removed 15 Jun 2026. https://developers.google.com/search/updates
- HowTo docs URL now redirects to the deprecation note; not in the supported gallery. https://developers.google.com/search/docs/appearance/structured-data/search-gallery [16 Oct 2026]
- Course Info (price, dates, instances) was phased out in 2025; Course LIST is still supported. https://developers.google.com/search/blog/2025/06/simplifying-search-results
- Practice-problem markup no longer shown; docs removed 6 Jan 2026.
- New AI optimization guide (15 May 2026) replaced "AI features and your website" (2 Dec 2026). https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Search Console has a "Search generative AI control" (all sites since 31 Aug 2026; default = included). https://support.google.com/webmasters/answer/16908024
- Spam policies explicitly cover attempts to manipulate generative AI responses (15 May 2026).
- Google may use user spam reports to take manual action (Apr 2026).
- Fake creator profiles are named as deception in the helpful-content doc [5 Oct 2026].
- Rater guidelines re-issued 10 Dec 2026. https://guidelines.raterhub.com/searchqualityevaluatorguidelines.pdf (image PDF; I read pages 1-60 by OCR)
- 2026 spam updates on the status dashboard: Mar, Jun, Aug, Sep, Dec (8 Dec). A "January 2027 core update" started 16 Dec 2026 with no end shown. https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history

## 1. Scaled content abuse and AI writing

Rule: many pages generated mainly to manipulate rankings rather than help users, "no matter how it's created". Examples: AI pages without added value; scraping, synonymising or translating; stitching pages together; multiple sites to hide scale; keyword pages that make no sense. If you host such content, exclude it from Search. https://developers.google.com/search/docs/essentials/spam-policies [23 Nov 2026]

- AI use is allowed. Mass AI pages without added value may violate policy. Google says to manually fact-check all AI output, including titles, descriptions, schema and alt text. https://developers.google.com/search/docs/fundamentals/using-gen-ai-content [1 Dec 2026]
- Separate pages for every query variation or AI fan-out query, made primarily to manipulate rankings, violates this policy; and more pages does not make a site higher quality. (AI optimization guide)
- Rater guidelines 4.6.5: raters should use Lowest when they strongly suspect scaled abuse after looking at several pages, even if unsure AI was used. 4.6.6: Lowest if all or almost all main content is copied, paraphrased or generated with little effort, originality and added value; AI use alone does not decide the rating. Ratings do not directly change rankings.
- Bing: large-scale content without oversight, quality control or editorial review may be excluded from the index. Bing also bans prompt injection aimed at its models. https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
- No published number exists: I found no Google page giving a safe article count, a posting rate, or a minimum word count. Google says it has no preferred word count.

## 2. Helpful content and E-E-A-T

https://developers.google.com/search/docs/fundamentals/creating-helpful-content [5 Oct 2026]
- E-E-A-T is not itself a ranking factor; trust matters most. Topics affecting finances or safety get a higher bar (judgement: internship fees, salaries, loans, contracts sit near this).
- Main content is judged on effort, originality, skill, accuracy.
- Warning signs: many topics hoping some rank; extensive automation on many topics; mainly summarising others; writing to word counts; re-dating unchanged pages; adding lots of content to look fresh.
- Who/How/Why: accurate bylines linking to author background; disclose substantial automation where readers would expect it.
- AI as the named author is "probably not the best way". https://developers.google.com/search/blog/2023/02/google-search-and-ai-content
- Small sites with no reputation information are not marked down for that alone (rater guidelines 3.3.5).

## 3. Doorway and location pages

Doorways: similar pages for similar queries that funnel to one place; pages for cities or regions funnelling to one page; near-identical pages closer to search results than a browseable hierarchy. Lists of cities a page wants to rank for = keyword stuffing. (spam policies)

For Anzeyl (one office): one real Bengaluru/HSR page. No "AI company in {city}" or "internship in {college/city}" templates. Industry pages only where there is genuinely different content (workflow, data, integrations, a demo).

## 4. Structured data

| Type | Status | For this site |
|---|---|---|
| FAQPage | no Google rich result | harmless; keep visible FAQs for readers; do not spend effort on it |
| HowTo | gone | do not add |
| Course list | supported, English, all regions | needs 3+ courses, ItemList on a summary page, real lecturer-led courses with a student roster; no prices or promos in names |
| Course Info / CourseInstance | no Google display | optional |
| Practice problems | gone | do not add |
| Article/BlogPosting | supported, no required fields | author name + url to a profile page; datePublished/dateModified equal to visible dates |
| ProfilePage | supported | author pages |
| BreadcrumbList, Organization | supported | keep; one consistent name, address, phone |
| LocalBusiness | supported | keep only if the address is real; no self-served ratings |
| Review/AggregateRating | supported with limits | reviews of yourself on your own site cannot earn stars; fake or undisclosed incentivised reviews are banned |
| JobPosting | supported | only for real, open, free-to-apply roles; see 6 |

Markup must match visible content; breaking it can bring a manual action. https://developers.google.com/search/docs/appearance/structured-data/sd-policies

## 5. Core Web Vitals and sitemap

- LCP within 2.5 s, INP under 200 ms, CLS under 0.1, at the 75th percentile of real page loads, mobile and desktop separately. https://developers.google.com/search/docs/appearance/core-web-vitals and https://web.dev/articles/vitals
- CWV are used in ranking; chasing a perfect score only for SEO "may not be the best use of your time". https://developers.google.com/search/docs/appearance/page-experience
- Google ignores priority and changefreq. lastmod is used only if consistently and verifiably accurate; it should mean the last significant change (main content, schema, links). Times need a time-zone offset. https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap [7 Dec 2026]
- Bing: do not set lastmod to the build time. https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/
- Repo problem: web/src/app/sitemap.ts uses new Date() for every page except guides, so each build marks 35 of 43 URLs as changed. out/sitemap.xml shows this.
- Crawl budget is not a concern at this size (guide is for 10,000+ or 1M+ pages). Crawling takes days to weeks and is not guaranteed.

## 6. JobPosting and internships

https://developers.google.com/search/docs/appearance/structured-data/job-posting [8 Sep 2026]
- employmentType INTERN exists.
- One page per role; never on a list page or a page with no job.
- Required: title, description (duties, skills, hours, education), datePosted, hiringOrganization, jobLocation (or remote fields).
- NOT allowed: any payment from applicants; fake or non-existent jobs; posts whose main purpose is collecting applicant data; resume collection when not hiring; ads disguised as jobs; login to view the description; expired posts without a past validThrough.
- baseSalary only from the employer and must be real. Title = role only.
- The Indexing API may be used only for JobPosting or livestream pages, not blog posts. https://developers.google.com/search/apis/indexing-api/v3/quickstart

Effect: a paid course, "course + internship" bundle or a permanently open "Apply for internship" form must not carry JobPosting. A genuine, dated, free-to-apply opening may.

## 7. Google Business Profile

https://support.google.com/business/answer/3038177 and https://support.google.com/business/answer/13763036
- Must meet customers in person during stated hours. Online-only businesses and lead-generation companies are ineligible.
- Virtual offices are ineligible. Co-working only with clear signage, customers received there, and own staff during hours. Shown addresses need permanent signage.
- One profile; real-world name only (no "Best AI Company Bangalore"); fewest categories.
- No review incentives (discounts, freebies, certificates), no only-ask-happy-customers, no staff review quotas, no reviews from employees or others with a conflict of interest. https://support.google.com/contributionpolicy/answer/7400114
- Local ranking: relevance, distance, prominence; cannot be bought. https://support.google.com/business/answer/7091
- To confirm with Anzeyl: is there signage and staff at the HSR address? If not, hide the address / do not claim walk-ins.

## 8. AI Overviews, ChatGPT, Perplexity, Copilot

- Google: page must be indexed, snippet-eligible, and the site included in the Search Console control. No llms.txt, special schema, chunking or AI-only rewriting needed. Inauthentic mentions do not help. AI Overviews start from ranked Search results. https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality
- ChatGPT: allow OAI-SearchBot; opted-out sites are not shown in search answers. GPTBot is training only and separate. https://developers.openai.com/api/docs/bots . ChatGPT also uses other search providers and lists Microsoft's privacy statement among them, so Bing indexing is worth doing. https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt
- Perplexity: allow PerplexityBot. https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- Bing/Copilot: IndexNow, accurate lastmod, facts explicit and near the top, one topic per URL, no NOARCHIVE. 
- Repo: robots.txt allows all bots (good). Make sure CloudFront/WAF/Hostinger bot rules do not block them.
- Not verified: the "utm_source=chatgpt.com" tag. OpenAI's publisher FAQ URL now redirects to an unrelated page.

## 9. Plan: about 100 articles on a new domain (judgement, built on the rules above)

### Quality gate: publish only if ALL are true
1. A specific reader and question; no other page on the site answers it (one URL per topic, variations merged).
2. At least one thing a generic AI answer could not contain: code we ran with its output, our own dataset or measurement, screenshots from our build, a worked local example, a decision template, an honest account of a mistake. Never invented.
3. Every fact, price, date and legal point has a primary source link, checked by a person.
4. A named real person wrote or reviewed it, consented to the byline, and can answer questions on it.
5. Someone outside the project reads it and does not need to search again.
6. Title, description, alt text and schema checked too; visible dates true.
7. The call to action fits the article and discloses that Anzeyl sells the thing.
Fail = stays out of the site (or noindex) until fixed.

### Pacing (no official number exists)
- Launch: 15-20 pieces that pass, including the 8 existing guides after review. Verify Search Console and Bing, submit the sitemap.
- Weeks 1-8: 2-3 a week. Then 3-5 a week only if indexing is healthy and a person can truly review them. About 100 in roughly 5-8 months.
- Budget 1-2 hours of expert review each. Review capacity sets the pace, not drafting speed.
- Stop-and-fix triggers: a growing share of "Crawled/Discovered - currently not indexed", clusters with no impressions after 8-12 weeks, or any manual action. Improve or merge before adding.
- Drafts can be written in bulk; publishing in bulk with thin review is the risk. Slow release does not rescue weak pages either.

### Suggested mix of 100
- 35 student learning (tied to the 4 courses), 20 internships/placements, 25 business buyer guides (cost drivers, scope, risk, build vs buy), 15 build logs and experiments, 5 tools/templates/original data.
- Do not go to 200 until the first 100 show indexing and enquiries.

### Authorship
- Author pages for real people (ProfilePage schema), short true bio, topics they cover. No AI headshots, invented names or credentials.
- "How we make these guides" page: AI helps draft, who checks, how to report an error.

## 10. Repo-specific fixes this implies
1. sitemap.ts: real per-page dates; drop build-time dates (priority can go).
2. guides/[slug]/page.tsx: author is the Organization, no visible byline; add author + reviewer + profile URL.
3. guides published 8 at once on 2026-12-21 while the site is not live: set `published` to the real go-live date.
4. FAQPage JSON-LD (Faq.tsx, guides): no Google benefit; leave or remove.
5. "Sample course names and durations", "Example content, to confirm" and similar notes: confirm or remove before launch; Course markup on sample courses would be inaccurate structured data.
6. No JobPosting until a real opening exists.
7. Guides array lives in one TS file; before 100 articles add required fields: author, reviewer, sources, originalElement, draft flag; fail the build if missing.
8. Domain change: launch on the final domain. If it must change later: 301 page to page, Change of Address, keep redirects at least 1 year. https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes

## Limits
- Nothing here promises 10-15 project or 100+ student enquiries a day. Google states indexing, ranking and serving are not guaranteed.
- "Dark" tactics (fake reviews, fake scarcity, fake vacancies, bought links, back-button traps) map directly to named policy violations above and put the domain at risk.
- Indian law (ASCI, CCPA dark-pattern rules, AICTE internship rules) was outside this task.
