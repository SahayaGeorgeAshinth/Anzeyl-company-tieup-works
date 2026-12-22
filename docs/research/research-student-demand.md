# Student and fresher search demand, India (checked 22 Dec 2026)

## How this was checked
- About 65 live web searches, 29 pages opened and read, and Google autocomplete for India (gl=in, 136 seed phrases; raw output in `suggest.txt` next to this file).
- Not found: search volumes and ranking difficulty. No keyword tool was available. Autocomplete shows that people search a phrase, not how many. Its place names lean to Tamil Nadu (Chennai, Coimbatore), probably because of this connection's location, so do not read them as national demand.
- The search tool is US-based, so ranking order in India may differ. Check Search Console after launch.
- Eight topics already covered in guides.ts are left out: ML from scratch, Python for ML, full stack roadmap, SQL basics, becoming a data analyst, quant shortcuts, 6-week placement plan, how to get an internship.
- Evidence codes: S = phrase or a close variant seen in autocomplete; W = live results checked; O = at least one page or official source for the topic opened; J = judgement, demand not confirmed.

## What the results show
1. Volume alone will not win. Masai's resources page advertises 570+ guides, 550+ project ideas and 350+ tools, with pages updated 21-22 Dec 2026. PrepInsta, FACE Prep, Naukri Campus, Internshala, AccioJob and JobRise fill the rest.
2. Most rival pages opened sell a course inside the advice and leave the same gaps: no worked example, no dataset link, no scoring method, no check date, conflicting exam patterns.
3. Internship trust is the sharpest unmet need. Autocomplete offers "aicte internship is real or fake", "fake internship offer letter", "how to check company is real or fake in india", "paid internship fees", "vtu internship company list 2026".
4. VTU context (Fueler report, a vendor blog citing January 2026 VTU data): 65,710 students had internships, 30,345 of them paying the host, 7,203 receiving a stipend. Needs the primary VTU/Deccan Herald source before we publish it. Deccan Herald blocked our fetch (403).
5. The Hans India (30 Jan 2026): VTU's vice-chancellor said squads would inspect companies and action would follow against those that advertise free internships and then ask for money.
6. CareerIndia (23 Sep 2026) reports that AICTE's internship portal terms, updated 15 Sep 2026, bar organisations from taking money from students for applying, selection or placement. The terms page itself could not be opened (404), so confirm it.
7. AICTE's 2019 policy (PDF read): 14-20 credits for BTech, 1 credit = 40-45 hours, 600-700 hours in total, daily diary signed by the supervisor. It allows both paid and unpaid internships.

## Site points that affect these topics
- Students page FAQ explains the internship but does not say whether it is paid, unpaid or fee-based. I searched the Students page, home page, components and site.ts. Students search exactly this. Anzeyl must supply the true answer.
- The site already has practice questions and timed mocks. Rivals gate or upsell these, so each aptitude/interview guide should link to a working one.
- Guides carry FAQPage JSON-LD. Google's documentation changelog says FAQ rich results stopped appearing from 7 May 2026. Keep the FAQs for readers; expect no extra space in Google results.

## Dated facts to re-check before publishing
- Google AI Plus free year for students: redeem by 31 Dec 2026, payment method needed, renews unless cancelled (Google blog). The site may not be live before it ends: write the offers page as a tracker.
- TCS NQT: PrepInsta lists about 83 questions in 191 minutes but contradicts itself on email writing.
- Wipro NLTH: FACE Prep describes about 128 minutes and also a 60-minute format.
- PM Internship: Internshala says Rs 9,000 a month (8,100 government + 900 company), 6-9 months; older pages say Rs 5,000 for 12 months. Official portal returned 404 to us.
- GSoC 2027: organisations 18 Jan-2 Feb, contributors 15-30 Mar (Google open source blog).
- CMI computer science summer 2027 deadline: 31 Jan 2027.
- AccioJob drives (own platform only, 392 analyst drives, 2026): Excel 86%, SQL 61%, Power BI 45%, Python 39%, Tableau 3%.

## Honest-content rules for this list
- Do not target "remove ai plagiarism", "chatgpt prompt for exam cheating", "fake offer letter create" or "internship certificate online free" as how-tos. Answer the worry behind them.
- Google's spam policy names mass AI pages that add no value as scaled content abuse. Publish in small batches, each with one thing readers can use: file, dataset, quiz, calculator or tested result.
- Bond, legal-notice, tax and salary pages need a qualified review.

## Suggested first 20 (judgement)
fake internship offer letter check; how to check company is real or fake in india; paid internship fees should you pay; aicte internship portal real or fake; vtu internship rules and portal; internship in bangalore with stipend for college students; internship for first year and second year students; summer internship 2027 timeline; internship report format and daily diary; final year project ideas for computer science ai; final year project viva questions; rag projects for beginners; how to learn coding with ai; chatgpt prompts for exam preparation; chatgpt resume prompts for freshers; how to explain project in interview for freshers; tcs nqt preparation; sql interview questions for freshers; power bi projects for beginners; placement guarantee and pay after placement courses.

## Topics (101)

### AI for study

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| chatgpt prompts for exam preparation | Get usable prompts to revise for a semester exam | College students, any branch | One real unit (e.g. DBMS normalisation) worked end to end: prompt, output, the error found, the fix; plan built from past papers; prompts that test you instead of telling you | S,W | aptitude |
| ai to make notes from pdf and youtube | Turn lectures and PDFs into revision notes | College students | Same 40-page PDF through 3 free tools, scored on what each missed; a 10-minute check routine; handwriting/scan problems | S | - |
| notebooklm for students | Set up source-grounded study from own notes | Exam-season students | Semester setup from syllabus + past papers, page-citation checks, what it gets wrong; note that a July 2026 rename is reported, verify name | S,W | - |
| ai tools for engineering students free | Choose a small free toolkit by task | Engineering students by branch | Branch-wise picks (CSE, ECE, mech, civil) with free limits, a "last tested" date and what we stopped using; no 50-tool list | S,W | ai-ml |
| free ai subscriptions for students india | Check which student offers are live and the catch | Students 18+ | Dated tracker: offer, verification, card needed, renewal price, how to cancel; retire expired offers. Gemini offer closes 31 Dec 2026 | S,W,O | - |
| chatgpt vs gemini vs claude for students | Pick one assistant | Students on free plans | Same 8 student tasks on free plans, outputs shown side by side, winner per task, date tested | S,W | - |
| ai for presentation making | Make a seminar or project PPT quickly | Students with a seminar due | Outline-first method, 10-slide final-year review template, how to avoid slides you can't defend in Q&A | S | - |
| ai for literature review | Find and compare papers for a project or paper | Final-year, MTech, researchers | Search-screen-extract-matrix workflow with a downloadable matrix; every citation opened and checked; disclosure line | S,W | - |
| ai hallucination examples | Understand and catch made-up answers | Students using AI for assignments | Five wrong outputs in Indian syllabus topics, how each was caught, a 2-minute check for facts, code and citations | S,W | ai-ml |
| ai plagiarism check for project report | Know what similarity/AI scores mean and what colleges allow | Final-year and PG students | Similarity vs AI score, what UGC 2018 rules do and don't cover, false positives, keeping drafts as proof; refuses "AI remover" tricks and says why | S,W | - |
| ai study planner | Build a realistic timetable | Students with backlogs or many subjects | Prompt plus free printable sheet; plans from hours actually free; what to do when you fall behind | S | aptitude |
| ai to solve maths problems step by step | Get unstuck and learn the method | Engineering maths, aptitude learners | Hint-first prompts, verifying by substitution or Python, where AI slips on arithmetic; practice set to do unaided | S | aptitude |
| what not to share with chatgpt | Use AI without leaking personal or company data | Students and interns | Checklist for Aadhaar, marks cards, client code, NDA work; settings to change; what to do after a slip | J,W | - |

### Prompts and AI careers

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| prompt engineering for beginners | Learn to write prompts that work | Complete beginners | Six before/after pairs on student tasks, one reusable pattern, 10 exercises with sample answers | S,W | ai-ml |
| prompt engineering jobs for freshers | Find out if this is a real job | Freshers tempted by short courses | Read of current India listings by title and skills asked; honest verdict: usually a skill inside another role; what to learn instead | S | ai-ml |
| ai jobs for freshers | See roles actually open without experience | Freshers, final-year | Role map (data annotation, QA, analyst, junior AI dev) with skills, one proof project each, scam signs in AI job ads | S | ai-ml |
| will ai replace software engineers in india | Decide whether to still choose IT | Students, parents | Both sides of the evidence with sources and dates, tasks shrinking vs growing, a semester-by-semester response | S,W | full-stack |
| generative ai roadmap for beginners | Get an ordered plan for LLMs, RAG, agents | Python-aware students | 8 weeks, one shipped artefact each week, what to skip, cost ceiling in rupees; distinct from our classic ML guide | S,W | ai-ml |
| deep learning vs machine learning vs llm | Get terms straight for exam or interview | Beginners, 2nd-3rd year | One business problem solved each way, with data needs and cost; 30-second interview answer | S | ai-ml |
| free ai course by government of india with certificate | Find genuine free courses | Students, 12th pass | YUVA AI for All, SWAYAM/NPTEL compared on hours, exam fee, certificate, what each proves to a recruiter | S,W | ai-ml |
| ai course after 12th without maths | Choose a route from commerce or arts | 12th-pass students, parents | Route chooser by stream and budget, maths really needed per role, questions to ask any college or institute | S,W | ai-ml |

### AI and ML build

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| maths for machine learning | Know how much maths is needed | ML beginners weak in maths | Only the topics used in a first model, each with a small NumPy exercise and a self-test to skip ahead | S,W | ai-ml |
| machine learning projects for beginners with source code | Build a first ML project | Students after basics | Three projects with Indian public data, baseline, metric, failure analysis and runnable code | S | ai-ml |
| kaggle for beginners | Start on Kaggle without getting lost | ML/data learners | First 7 days: one dataset, one notebook, one honest score; how to describe Kaggle on a resume | S | ai-ml |
| rag projects for beginners | Build a document chatbot | Python students | Syllabus/regulations bot with 30 test questions, scoring sheet, cost log, deploy and privacy notes. Top tutorial has no evaluation or deployment | S,W,O | ai-ml |
| ai agent projects for beginners | Build a small useful agent | Students with API basics | One agent with 2 tools, a step limit, logs and human approval; when a plain script is better | S | ai-ml |
| machine learning interview questions for freshers | Prepare for ML rounds | ML freshers | 40 questions grouped by what they test, each tied to a project decision, plus timed quiz on site | S,W | ai-ml |

### Learning to code

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| how to learn coding with ai | Use AI without becoming dependent | Beginners | Try-hint-explain-rewrite loop, weekly no-AI test, sample tutor prompt, signs of dependence | S,W | full-stack |
| github copilot free for students | Activate and use the student plan | Verified students | Current steps from GitHub docs, rejected-verification fixes, monthly recheck, settings for learners | S,W,O | full-stack |
| vibe coding for beginners | Understand and try building by prompting | Students, non-coders | Build one small app, then audit it: login, data, secrets; what you must explain in an interview | S,W | full-stack |
| python vs java for placements | Pick a first language | 1st-2nd year | Decision by target role and campus tests; same problem in both; when switching is a mistake | S,W | full-stack |
| learn python in 30 days | Follow a daily plan | Absolute beginners | 30 small tasks with checks on site, catch-up days, what 30 days will not give you | S | ai-ml |
| oops concepts in python for interview | Explain and code OOP | Students before technical rounds | One example grown through all four ideas, common wrong answers, 12 follow-ups | S | full-stack |
| python interview questions for freshers | Practise Python rounds | Freshers | Output-prediction and small coding tasks, not definitions; explanation for each wrong option | S | ai-ml |
| python projects for resume | Choose projects worth listing | Freshers | 5 projects with a user, a test and a sample resume line; what to drop (calculators, clones) | S | full-stack |
| dsa for placement how many leetcode questions | Set a realistic DSA target | 2nd-4th year | Target by company type with source limits shown, pattern checklist, stop rule, 12-week tracker | S,W | aptitude |
| git and github for beginners | Learn enough Git for team projects | 1st-3rd year, interns | Only the 10 commands a student team uses, a rescue table for common mistakes, one practice repo | S | full-stack |
| github profile readme for freshers | Make a profile recruiters can scan | Job seekers | Before/after profile, README template with result and limits, pin order, no fake green squares | S,W | full-stack |

### Web development

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| full stack project ideas for resume | Pick a web project that stands out | Final-year, freshers | 8 local-business problems with schema, scope cuts, test plan and demo script | S | full-stack |
| mern stack vs java full stack vs python | Choose a stack for fresher jobs | Course choosers | Comparison by job type and time to first deploy, source limits stated, checker for your own city's listings | S,W | full-stack |
| react interview questions for freshers | Prepare React rounds | Web freshers | Broken components to fix plus short answers; mistakes that show copied code | S | full-stack |
| javascript interview questions for freshers | Prepare JS rounds | Web freshers | Predict-the-output set, closures/async drawn step by step, on-site practice | S | full-stack |
| how to deploy a full stack project for free | Put a project online with a live link | Students with finished apps | One app deployed end to end; dated free-tier limits (sleep, database expiry), secrets checklist | S,W | full-stack |
| rest api projects for beginners | Practise back-end building | Web learners | Three APIs of rising difficulty with validation, auth, error cases and a test collection | S | full-stack |

### Data analytics

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| sql interview questions for freshers | Prepare SQL rounds | Analyst and developer freshers | One small dataset, 40 questions run on it, expected output shown, common wrong query explained | S,W | data-analytics |
| sql joins practice questions | Master joins by doing | Learners past SELECT | 15 graded tasks including duplicates and NULLs; row-count prediction before running; goes beyond our beginner guide | S | data-analytics |
| sql projects for data analyst | Build a SQL-only portfolio piece | Analyst aspirants | One public Indian dataset, 12 business questions, cleaning log, one-page findings | S | data-analytics |
| data analyst projects for resume for freshers | Choose and present portfolio work | Analyst freshers | 4 projects with exact dataset links and licence, time needed, a quality checklist and sample resume bullets | S,W | data-analytics |
| power bi projects for beginners | Build a dashboard properly | Analyst learners | One star schema built step by step with date table and DAX, .pbix file, review rubric; rivals skip this | S,W,O | data-analytics |
| power bi vs tableau vs excel | Decide what to learn first | Course choosers | Order by role, hiring-drive data with its limits, cost and laptop needs (Windows vs Mac) | S,W,O | data-analytics |
| excel interview questions for data analyst | Pass the Excel test | Analyst freshers | Downloadable test sheet: lookups, pivots, cleaning, 30-minute timer, marked solution | S,O | data-analytics |
| pandas interview questions | Prepare Python data rounds | Analyst/ML freshers | Each question paired with its SQL equivalent; merge, groupby and missing-value traps | S | data-analytics |
| data analyst interview questions for freshers | Prepare for the whole process | Analyst freshers | Round by round incl. case question and "explain this chart", with a scored sample answer | S | data-analytics |
| data analyst vs business analyst vs data scientist | Choose a role | Students, BCom/BBA/BSc | A day's work, entry bar and first project per role; short self-quiz; salary claims shown with source and doubt | S,W | data-analytics |

### Aptitude and tests

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| tcs nqt preparation | Know the pattern and prepare | 2026-27 batches | Pattern with "checked on" date and where sources conflict, 3-week plan, free timed mock on our site | S,W,O | aptitude |
| wipro nlth exam pattern | Prepare for Wipro test and essay | Freshers | Explains the 60 vs 128-minute conflict, trust-your-invite rule, two marked sample essays | S,W,O | aptitude |
| infosys accenture cognizant test pattern comparison | Reuse one preparation for several drives | Mass-recruiter applicants | One table: rounds, sections, overlap, date verified; one shared plan and company-only extras | W | aptitude |
| logical reasoning questions for placement | Practise reasoning, esp. seating arrangement | Freshers | Diagram method shown move by move, time per set, when to skip, practice with explanations | S,W | aptitude |
| data interpretation questions with solutions | Speed up DI and caselets | Freshers, exam aspirants | Approximation first, 6 sets by difficulty, time log, error types; separate from our quant shortcuts | S,W | aptitude |
| verbal ability for placement | Improve grammar, RC and email writing | Regional-medium students | 20 errors common in Indian English, short RC drills, email task marked at 3 levels | S,W | aptitude |
| aptitude formulas pdf for placement | Get a one-page revision sheet | Freshers the week before a test | Free ungated 2-page sheet, each formula with when-not-to-use and one question | S | aptitude |

### Interviews

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| group discussion topics for freshers | Prepare points and behaviour | Freshers, MBA aspirants | 15 topics with sourced facts for both sides, entry lines, scoring sheet to practise with friends | S,W | aptitude |
| self introduction for freshers in interview | Write a 60-90 second intro | Freshers | Builder with examples for no project, gap, non-CS, BCA, regional medium; record and self-check list | S,W,O | aptitude |
| hr interview questions for freshers with answers | Answer HR questions honestly | Freshers | What each question checks, weak vs better answer, hard ones: backlog, bond, relocation, salary | S | aptitude |
| how to explain project in interview for freshers | Present a project clearly | Final-year, freshers | 2-minute script, your-part-in-a-team wording, 15 follow-ups, handling AI-written code honestly | S,W | full-stack |
| ai mock interview practice free | Practise with AI | Freshers | Copy-paste interviewer prompt with scoring rubric, voice set-up, what AI feedback misses, human check | S,W | aptitude |
| how to improve english speaking for interviews with ai | Speak with more confidence | Tamil, Hindi, Kannada, Telugu medium | 20-minute daily routine, topics in simple English, misheard-accent caveat, progress recordings | W | aptitude |

### Resume and applying

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| chatgpt resume prompts for freshers | Improve a resume using AI | Freshers | One real-looking sample resume through 6 prompts, invented claims caught and removed, do-not-fake rule | S,W | aptitude |
| resume for freshers with no experience | Write a one-page resume | Freshers with thin profiles | Free Word template, project bullets for CSE/ECE/BCom, before/after, no fake internships | S,W | aptitude |
| ats resume checker for freshers | Know what ATS does and fix parsing | Portal applicants | Copy-paste text test anyone can run, myth list, why a "score out of 100" is not a real ATS score | S,W | aptitude |
| linkedin profile for students with no experience | Set up a findable profile | Students | Headline formula, 3 full sample profiles, what to post, how to message without spamming | S,W | - |
| cold email for internship | Write a message that gets read | Internship seekers | 5 emails with real-looking context, tracker sheet, honest note that India student reply rates are not known | S,W,O | - |
| off campus placement for freshers | Run an off-campus search | Unplaced and tier-3 students | Weekly system, eligibility-by-batch reading, tracker, fake-drive checks; platform data labelled as such | W,O | aptitude |
| low cgpa and backlog placement eligibility | Know which doors are open | Students below 60% or with backlogs | Rules by employer type with check date, active vs cleared backlog, how to answer the question truthfully | W | aptitude |

### Career choices

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| non it to it career switch for freshers | Plan a move into IT | Mechanical, civil, BCom, BSc graduates | Role chooser by background, 6-month hours budget, when not to switch, interview answer for "why IT" | S,W | data-analytics |
| bsc computer science and bca jobs for freshers | See roles open without BTech | BCA/BSc CS students | Role list with eligibility wording to look for, skills gap vs BTech, 3 starter projects | S,O | full-stack |
| mtech or job after btech cse | Decide study vs work | Final-year CSE | Decision sheet: cost, lost income, GATE odds, goals; examples for three student types | S,W | - |

### Projects

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| final year project ideas for computer science ai | Pick a project with your guide | Final-year CSE/IT/AI | 12 ideas with dataset, metric, cost, team split, scope cut and risk; not 100 titles | S,W,O | ai-ml |
| final year project viva questions | Defend own project | Final-year students | Fill-in question set about your data, choices, results and failures; rivals list generic theory | S,W,O | ai-ml |
| mini project ideas for engineering students | Choose a 3-6 week project | 2nd-3rd year | Sorted by weeks, budget and branch with a definition of done and a demo checklist | S | full-stack |
| project report format for final year | Write and format the report | Final-year students | Editable template, chapter-by-chapter example from one project, "follow your university's rule first" | S | - |
| hackathon project ideas for college students | Win or finish a hackathon | Student teams | Idea filter against judging criteria, 24-hour plan, 3-minute pitch script, what teams overbuild | S,W | full-stack |
| open source for beginners and gsoc 2027 | Start contributing before GSoC | 2nd-4th year coders | Week plan to the 15-30 March 2027 window, choosing an org, first PR, proposal outline | S,W,O | full-stack |

### Internships

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| internship for first year and second year students | Find realistic early options | 1st-2nd year | Route table by skill level and month, self-made project as fallback, age and year limits checked | S,W,O | - |
| vtu internship rules and portal | Meet VTU requirements safely | VTU students, Karnataka | Plain steps with links to VTU circulars, approval before start, documents, questions for the company, fee complaints | S,W,O | - |
| aicte internship portal real or fake | Check the portal and listings | Engineering/diploma students | Yes it is real, a listing still needs checks; official address, fee ban as reported, 5-minute listing check | S,W,O | - |
| pm internship scheme eligibility and stipend | Check if they qualify and apply | 18-25 graduates, final-year | Eligibility checker, old vs revised stipend explained, NOC sample, link only to official portal | S,W,O | - |
| internship in bangalore with stipend for college students | Find a local internship | Students in or moving to Bengaluru | Area/commute and cost notes, where to look, stipend questions, plus our own openings with pay or no pay stated plainly | S,W | all |
| paid internship fees should you pay | Decide whether a fee is acceptable | Students offered pay-to-intern | Training vs internship test, what a fee may honestly cover, refund questions, state our own terms openly | S,W,O | - |
| virtual internship with certificate free worth it | Judge online internships | Tier-2/3 students | Scorecard: real task, reviewer, output, verification; how to list it truthfully on a resume | S | - |
| internship report format and daily diary | Submit the report correctly | Current interns | Filled 4-week diary sample based on AICTE's format, report template, confidentiality and viva tips | S,W,O | - |
| summer internship 2027 timeline | Know when to apply | 2nd-3rd year, MCA | Month calendar of checked official deadlines only (CMI, GSoC etc.), with last-checked dates | S,W,O | - |

### Scams and money

| Query | Intent | Audience | What our page adds | Evidence | Course link |
|---|---|---|---|---|---|
| fake internship offer letter check | Verify an offer today | Students holding an offer | Annotated genuine vs fake letter, 10-minute check, what to send the college, 1930 if money went | S,W,O | - |
| how to check company is real or fake in india | Verify a small employer | Students, parents | MCA, GST and Udyam steps including proprietorships, which rivals skip; what registration does not prove | S,W,O | - |
| telegram part time job scam | Recognise and exit a task scam | Students seeking side income | Message-by-message walk-through, stop point, first-hour action list, cybercrime.gov.in and 1930 | S,W | - |
| data entry job penalty legal notice | Respond to a threat after signing up | Students threatened for money | What a demand email is and isn't, evidence to keep, where to report, free legal-aid route; reviewed by a lawyer | W | - |
| fake internship certificate consequences | Weigh the risk of buying one | Students short of internship hours | How checks work, college and employer risk without invented penalties, honest ways to fill the gap in 4 weeks | S,W | - |
| placement guarantee and pay after placement courses | Read the fine print | Course buyers, parents | Contract checklist for any institute incl. ours: definition, triggers, refund, evidence behind placement % | S,W,O | all |
| ctc vs in hand salary for freshers | Know real take-home | Offer holders | Offer letter decoded line by line, calculator, dated tax/labour-code assumptions, variable-pay trap | S,W | - |
| service bond for freshers in it companies | Understand a bond before signing | Offer holders | What the 2025 Supreme Court case did and did not decide, clause checklist, questions to HR; lawyer-reviewed | W | - |
| freelancing for students in india | Get a first client | Skilled students | First client from local shops, one-page agreement, pricing sheet, invoice, tax basics to verify | S,W | full-stack |

## Pages opened

- https://www.masaischool.com/resources
- https://www.masaischool.com/resources/cold-email-to-recruiters-templates
- https://www.masaischool.com/resources/how-to-find-an-internship-as-a-first-year-student
- https://www.masaischool.com/blog/will-ai-replace-software-engineers-in-india-what-the-2026-data-actually-says/
- https://www.masaischool.com/blog/placement-guarantee-vs-pay-after-placement/
- https://www.careerindia.com/features/aicte-internship-scams-new-2026-rules-to-identify-fake-offers-and-protect-your-career-011-65999.html
- https://www.fueler.io/blog/pay-to-intern-in-india-how-mandatory-internships-created-a-market-for-paid-certificates-2027-report
- https://assets.thehansindia.com/karnataka/separate-inspection-squads-to-inspect-internship-implementation-v-c-1043736
- https://aicte.gov.in/sites/default/files/AICTE%20Internship%20Policy.pdf
- https://theinternship.in/vtu-internship-portal/
- https://internshala.com/blog/prime-minister-internship-scheme/
- https://blog.google/intl/en-in/products/start-the-academic-year-with-one-year-of-gemini-on-us/
- https://edunewsletter.openai.com/p/top-chats-from-college-students-in
- https://docs.github.com/en/copilot/how-tos/copilot-on-github/set-up-copilot/enable-copilot/set-up-for-students
- https://opensource.googleblog.com/2026/12/collaborate-code-create-gsoc-2027-is-here.html
- https://www.cmi.ac.in/admissions/internships.php
- https://faceprep.in/article/ai-project-ideas-for-cse-final-year-students-2026/
- https://faceprep.in/article/how-to-introduce-yourself-in-an-interview/
- https://faceprep.in/article/wipro-nlth-2026-registration-dates-and-test-pattern/
- https://prepinsta.com/tcs-nqt/syllabus/
- https://www.upgrad.com/blog/machine-learning-viva-questions
- https://www.freecodecamp.org/news/rag-explained-simply-with-a-real-project/
- https://www.jobaaj.com/blog/8-power-bi-projects-that-get-you-hired-in-india-in-2026
- https://acciojob.com/blogs/career-guidance/software-job-from-tier-3-college-india-2026
- https://acciojob.com/blogs/latest/most-in-demand-data-analytics-skills-in-2026-based-on-328-real-job-descriptions
- https://scamdekho.in/blog/how-to-verify-a-company-before-joining-or-paying-in-india-2026
- https://www.buildfastwithai.com/blogs/best-ai-tools-for-indian-students-2026-free
- https://developers.google.com/search/docs/essentials/spam-policies
- https://developers.google.com/search/docs/appearance/structured-data/faqpage

Could not open: Deccan Herald (403), Naukri Campus (403), Digital India (403), Search Engine Land (403), LumiChats (429), pminternship.mca.gov.in (404), AICTE portal terms (404, guessed address).