# Growth plan: project and internship enquiries

Written 22 Dec 2026 from live search results, about 30 competitor sites and primary rules from Google, Meta, TRAI and the
Consumer Protection Authority. Rankings were read once, on one day. Anything marked (judgement) is a planning estimate, not a fact.

## 1. The honest target

The goal is 10 to 15 project enquiries and 100 student enquiries a day. This is the traffic those numbers need:

| Goal | Share of visitors who enquire | Visits needed a month |
| --- | --- | --- |
| 10 project enquiries a day | 1.5% (judgement) | 20,000 |
| 15 project enquiries a day | 1.5% (judgement) | 30,000 |
| 100 student enquiries a day, from course and internship pages | 2% (judgement) | 150,000 |
| 100 student enquiries a day, from blog readers alone | 0.3% (judgement) | 1,000,000 |

Ahrefs found that about 6% of new English pages reached Google's top 10 within a year. So search is the long-term engine, and
other channels have to bring the first six months of enquiries.

| Months after launch (judgement) | Projects a day | Student enquiries a day | Mostly from |
| --- | --- | --- | --- |
| 1 to 2 | 0 to 1 | 5 to 20 | people Anzeyl knows, Google Business Profile, first listings |
| 3 to 4 | 1 to 3 | 20 to 60 | colleges, internship portals, small ad tests |
| 6 | 2 to 5 | 50 to 100+ | all of the above, an ad budget, search starting |

Nobody should promise Anzeyl the full numbers by a date. Aim first for 2 to 3 qualified project conversations a day: 300 enquiries
a month is more than a two-founder company can quote.

## 2. Who we are up against, and where they are weak

| Rival group | Strong at | Weak at | Our answer |
| --- | --- | --- | --- |
| Bengaluru agencies (Nextwebi, W2S, Render Infotech, Zinavo) | Reviews, years in business, broad searches | Hidden prices, no demo, abstract wording | Specific problem pages, a demo to try, running costs explained |
| Low-price sellers (chatbots from Rs 9,999) | Price | Little on limits, running costs or handover | Don't fight on price. Say what a cheap bot can't do |
| WhatsApp and invoice products (WATI, AiSensy, TaskAutomate) | Ready today, cheap | Odd documents, special rules, connections | Recommend them when they fit. Sell the part they don't cover |
| Training firms (ACTE, FITA, Networkers Home in the same HSR sector) | Many pages, reviews | Fees unclear, "free" pages that sell paid tracks, countdowns, job guarantees | State fee, stipend, hours and selection first |
| Test and internship portals (IndiaBIX, Internshala) | Huge libraries | No mentoring, no local contact | Tests that start with no login. List real openings on the portals |

**Win now:** WhatsApp chatbots in Bengaluru, clinic chatbots, documents that invoice tools don't handle, Tally and IndiaMART connections,
honest cost and comparison guides, internship scam checks, VTU rules.
**Not yet:** "custom software company Bangalore", "AI chatbot company India", plain invoice entry, work that needs ISO or SOC 2.

## 3. How the site turns visitors into enquiries

These replace dark patterns. India's 2023 Guidelines ban 13 of those (fake urgency, guilt wording, hidden charges, forced sign-ups and so
on), with penalties reported up to Rs 10 lakh for a first violation. PhysicsWallah was fined Rs 5 lakh in 2026.

| What people respond to | How the site uses it |
| --- | --- |
| Being understood | Every service page opens with the owner's own problem, not our technology |
| An easy first step | One line and a phone number, or one tap to WhatsApp with the topic already written |
| Seeing it work | A scripted demo to tap through, labelled as a demo |
| Their own loss, in their own numbers | "What typing by hand costs you" uses only what the visitor types in |
| Give first | Calculators, brief builder, tests and guides with no phone number asked |
| Less risk | Limits, running costs and "when you should not hire us" on every service page |
| Trust in a new company | We say we are new, and show what can be checked: the portal, the address, the registration |
| Real deadlines and limits | Shown only when true, from `content/internships.json` |
| Fast, clear replies | Reference number, what happens next, and alerts that mark business and student enquiries |

## 4. Week by week

**Before launch**
1. Anzeyl fills in the facts sheet (section 6). The live deploy is blocked until it is done.
2. Domain, AWS, email and a business phone number, all in Anzeyl's name.
3. Lawyer reads the privacy policy, terms, internship terms and the articles on hold.
4. One real test enquiry of each kind, from a phone, all the way to the inbox and the dashboard.

**Launch week**
1. Search Console and Bing Webmaster Tools: verify and submit the sitemap. Set `launchDate` in `content/release.json`.
2. Google Business Profile, only if the office has a sign and staff in stated hours. Exact registered name, real photos.
3. The founders write to people they know: past contacts, accountants, web designers, small agencies who need a build partner.

**Weeks 2 to 4**
1. Apply for the VTU internship portal. VTU students must use it (about 81,000 had registered by the end of January 2026).
2. List real openings on the AICTE portal and, if there is a stipend, on Internshala. Both forbid charging applicants.
3. Contact 30 to 50 nearby placement cells one by one with a one-page fact sheet and a free workshop offer (judgement).
4. Ask every genuine client and learner for a Google review, the same way each time, with no reward.

**Months 2 to 3**
1. Small, capped ad tests: exact Google searches for WhatsApp chatbot and clinic terms; click-to-WhatsApp for internships.
2. Judge ads by the cost of a person reached and qualified. Published ranges are Rs 1,200 to 3,500 per business lead and
   Rs 100 to 350 per course lead, from one agency. At those rates 10 project leads a day costs Rs 3.6 to 10.5 lakh a month.
3. First client write-up, with written permission.

**Months 4 to 6**
1. Use Search Console to find pages at positions 8 to 20 and improve those first.
2. Add the next industry page only if the clinic page brings enquiries.
3. Decide on more articles from what the first 100 bring in.

## 5. Articles

- About 100, released 20 at launch and then 3 a week. Google calls mass pages without added value spam, however they are made.
- Each has something to use at once: a worked example, template, table or tested code, plus sources with the date checked.
- Articles that need a lawyer, an accountant, a real test or facts from Anzeyl are on hold. The reason is in the file.
- Check pages with changing rules every month: WhatsApp charges, UPI fees, call rules, data protection, exam patterns.

## 6. Facts sheet for Anzeyl

Answer in writing. Each answer goes into `content/facts.json`.

1. Internship: is there any fee? Any stipend? How long, how many hours a week, office or online, how many places?
2. Do interns get a certificate and a reference? Who reviews their work, and how often? Do they work on client projects?
3. Must an intern buy a course? (The portals above only accept internships with no charge.)
4. Courses: fees, batch dates, teachers, length, refund terms. The real syllabus.
5. Projects: a price range you will honour for a WhatsApp bot, a website, an online store, a web app and a mobile app.
6. Who owns the code and accounts after payment? How long is support included? How are payments split?
7. Working hours, and how fast you will really reply.
8. Do you sell mobile apps, SEO and sales forecasting today, and who does that work?
9. Udyam number and the registered business name to show.
10. ~~The phone number for the site.~~ Answered 22 Dec 2026: +91 84314 86891 for calls and WhatsApp.
11. Names, roles, short bios and photos of the people to show on the About page.

## 7. Handling the calls

- 100 enquiries at five minutes each is more than eight hours of work. One trained person needs to own student enquiries.
- Business first: call back within the hour in working hours. A large US study found much better odds of a real conversation within an hour.
- An enquiry allows sales follow-up for seven days under TRAI's September 2026 change, unless the person agreed to more. The dashboard marks this.
- If nobody can answer, slow the promotion. Students left waiting become bad reviews.

## 8. What to watch every Monday

| Number | Where |
| --- | --- |
| Enquiries by type and source, and how many were reached | Leads dashboard |
| Call and WhatsApp taps by page | Leads dashboard |
| Time from enquiry to first reply | Leads dashboard |
| Pages indexed, and searches at positions 8 to 20 | Search Console |
| Cost per qualified enquiry, for each ad | Ad account and dashboard |

Stop anything that has cost money for four weeks without a qualified enquiry.
