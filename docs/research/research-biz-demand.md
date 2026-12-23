# Business-owner search demand, India: notes (22 Dec 2026)

## Method and limits
- 74 live searches plus 127 seed phrases through Google autocomplete set to India/English. Raw autocomplete: suggest-biz.txt in this folder.
- The search tool is US-based, so "what ranks" means "what the tool returned", not exact google.co.in positions. Autocomplete shows people type a phrase, not how many. No search volumes found. Check volumes in Search Console / Keyword Planner before ordering the work.
- Almost all INR prices online come from vendors selling the thing. Quote as "vendor-published range", with date, or use Anzeyl's own numbers.
- 403/404 when opened: PIB e-Sushrut release, tallysolutions.com (2 pages), Business Standard, YourStory, two dev.to pages, innovativeais (410), TRAI PR (scanned PDF).

## What the results look like
1. Agency cost blogs dominate cost terms (codingclave.com appears in custom software, chatbot, CRM, school, healthcare, pharmacy, PWA; also innovativeais, ecorpit, aalpha, dev.to/buildbyravirai). Weak points on pages opened: self-reported ranges, no method, internal contradictions, no sample scope.
   codingclave CRM guide: body says SaaS wins by Rs 12.5L for a 10-35 user SMB; its FAQ says custom saves Rs 9L for 15-30 users.
2. Tally's own site fills most Tally terms (invoice capture, reminders, multi-godown). Do not fight it on "how to in Tally"; win on "what Tally does not do / connecting Tally to X".
3. WhatsApp terms: tool vendors comparing themselves. AiSensy's 3-way page has undated prices, mixes monthly and quarterly, and leaves out Meta charges.
4. Industry software: Capterra, IndiaMART, SoftwareSuggest listings. Few pages say "buy this cheap thing, build only this part".
5. HSR Layout / Bangalore company terms: Clutch and GoodFirms directories. Needs profiles, Google Business Profile and one good local page, not many area pages.

## Dated facts that make old pages wrong (use carefully, link the source)
- WhatsApp (Meta docs, opened): from 1 Oct 2026 service messages are charged after 1,000 free per number per month; utility messages inside the 24h window are charged. Eligible India customers must move accounts to INR by 31 Dec 2026; from 1 Jan 2027 Meta stops delivery from non-INR accounts of eligible customers. URGENT.
  https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
- WhatsApp India rates as listed by a vendor citing Meta's card: marketing Rs 0.8631, utility/auth/service Rs 0.115, +18% GST. AiSensy lists different numbers. Confirm on Meta's rate card. https://whautomate.com/whatsapp-business-api-pricing-india
- WhatsApp AI rule: general-purpose assistants barred when that is the main product, since 15 Jan 2026; a business serving its own customers with AI is allowed. https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform
- UPI MDR from 15 Oct 2026: 0.4% on merchant payments above Rs 2,000, cap Rs 300, zero up to Rs 2,000, small P2PM merchants (<= Rs 1 lakh/month by QR) exempt. https://entrackr.com/news/npci-sets-04-mdr-on-upi-above-rs-2000-caps-fee-at-rs-300-for-rs-75000-and-higher-transactions-12536682
- TRAI Sept 2026 amendment: automated/AI-voice calls must be declared with their numbers; undeclared = spam; up to Rs 0.05/min termination charge; 140/1600/1601 series exempt. Start date not found. https://www.policyedge.in/p/trai-finalises-new-spam-rules-covering-ai-detection-robocalls-and-consumer-appeals
- DPDP: main duties start 13 May 2027. https://www.taxmann.com/post/blog/dpdp-act-compliance-checklist-for-businesses
- E-invoice: 30-day limit for turnover >= Rs 10 crore since 1 Apr 2025; Rs 5 crore threshold for e-invoicing (secondary sources). https://www.indiafilings.com/learn/gst-einvoice-30-day-rule-10crore-turnover/
- E-way bill Ship-To GSTIN and closure changes: on hold since 29 Jul 2026. Many pages still say 1 Aug. https://sovos.com/regulatory-updates/global-vat/india-e-way-bill-august-2026-delay/
- e-Sushrut@Clinic: Rs 499/month for up to 5 users, Rs 299 after subsidy, free 3 months, HPR doctors only. https://www.omnicuris.com/medshots/editorial_picks/e-sushrut-clinic-affordable-hmis-small-clinics
- Digital MSME subsidy: described as "yet to be launched" in the ministry's 2025-26 booklet, per GimBooks review of 28 Jun 2026; other sites advertise 50-75%. https://www.gimbooks.com/blog/digital-msme-scheme/amp/
- RBI Digital Lending Directions 2025 (primary): data stored only in India, one-place website disclosure, app reporting on CIMS. https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12848
- IndiaMART Push API: paid sellers, add-on, no hands-on support, turns off after 48h of failures. https://help.indiamart.com/knowledge-base/integration-of-indiamarts-lead-manager-crm-push-api-with-third-party-crms-real-time-push-of-leads
- Tally + AI: open-source MCP server, MIT, read and write tools, writes ON by default, BLOCK_WRITE=1 hides them. https://github.com/dhananjay1405/tally-mcp-server
- Sarvam voice agent: Rs 3.50/min pay-as-you-go to Rs 3.00, ex GST, telephony separate. https://www.sarvam.ai/products/voice-agents/pricing
- Zoho CRM + Tally: cloud app cannot reach the desktop company file without a local agent; Tally must be open. https://itforsme.in/integrations/zoho-crm-with-tally
- 99acres/MagicBricks: leads arrive by webhook via account manager, CRM sync, alert email or CSV. https://richautomate.in/blog/99acres-magicbricks-leads-whatsapp-auto-reply-india-2026

## Volume warning
Google's spam policy names scaled content abuse and doorway abuse. So 200 thin or city-swapped posts would put the site at risk. https://developers.google.com/search/docs/essentials/spam-policies

## Publishing order (judgement)
Wave 1, money pages (first 15): custom software cost; website cost; app cost; AI chatbot cost; WhatsApp API charges; AI calling agent price; custom CRM vs Zoho; Tally integration with third-party software; Tally-WhatsApp; Zoho CRM + Tally; IndiaMART leads; choose a company in Bangalore; agreement/source code; freelancer vs agency; AI pilot.
Wave 2: dated-rule pages (WhatsApp INR, UPI MDR, TRAI, e-way bill hold, DPDP) since they need an owner to keep them current.
Wave 3: industry pages, each with one worked workflow, only where Anzeyl can really build it.
All pages: named author, "last checked" date, sources, and a plain "when not to hire us" section.

## Autocomplete evidence (phrases returned)
"software company in hsr layout"; "whatsapp business api charges in india"; "ai calling agent price in india"; "tally integration with third party software / whatsapp / shopify / zoho crm / claude"; "tally whatsapp integration charges"; "erpnext vs odoo"; "odoo implementation cost in india"; "e invoice limit 2026-27"; "e way bill api changes 2026"; "gstr 2b reconciliation in excel"; "website amc charges"; "website redesign cost in india"; "payment gateway integration in website cost"; "convert excel to web application"; "nbfc software price in india"; "hotel management software price india"; "school management software price in india"; "abdm integration checklist"; "dpdp act compliance checklist"; "software maintenance tds rate"; "why is my website not getting leads"; "crm for real estate channel partner".
Returned nothing: "mvp development cost", "ai for clinics", "coaching app development cost", "ai chatbot for business" (may be throttling or low demand).

## Topics
The 75 topics with intent, audience and angle are in the structured result. Every one was matched to at least one live search above; the angle is judgement based on what those results lacked.
