# Dark pattern check

India's Guidelines for Prevention and Regulation of Dark Patterns, 2023 list 13 practices that a business must not use.
Go through this list before launch, once a year, and whenever a form, price, offer or popup changes. One named person signs it.

`scripts/check-launch.mjs` looks for pressure wording such as "only 3 seats left" or "100% job" in the built pages. It can't
judge a design or an offer, so a person must do that.

This is a working checklist, not legal advice. Ask the lawyer who reads the terms to look at it too.

"What the code does" was checked on 22 Dec 2026. The last column is for the person who signs.

| # | Practice | What it means | What the code does | OK? |
| --- | --- | --- | --- | --- |
| 1 | False urgency | Invented scarcity, countdowns or popularity | No sales countdowns or seat counters. The only timer is the mock test's own clock. Places and dates come from `content/internships.json` and must be true | |
| 2 | Basket sneaking | Adding items or donations without asking | Nothing is sold or paid for on the site | |
| 3 | Confirm shaming | Guilt or fear in the "no" choice | The analytics choice says "Allow" and "Don't allow" | |
| 4 | Forced action | Making people sign up or give details for something unrelated | Practice, mock tests, tools and guides open without a login or phone number. An account is only for saving scores | |
| 5 | Subscription trap | Hard to cancel, or card details for something free | No subscriptions and no card details | |
| 6 | Interface interference | Pushing one choice and hiding the other | Both analytics buttons look the same. The updates box starts unticked | |
| 7 | Bait and switch | Offering one thing and giving another | Depends on Anzeyl: internships and courses must match the page | |
| 8 | Drip pricing | Showing charges late, or "free" that isn't | Fees appear when Anzeyl states them in `content/facts.json`. A live deploy stops if the internship fee or stipend is missing | |
| 9 | Disguised advertisement | Ads that look like news or user content | No paid content. Demo chats and sample scores are labelled as such | |
| 10 | Nagging | Repeated interruptions | No popups. The analytics question is asked once | |
| 11 | Trick question | Confusing wording or double negatives | The updates box is one plain sentence that says you can stop any time | |
| 12 | SaaS billing | Silent renewals or charges | No billing on the site | |
| 13 | Rogue malware | Fake warnings or harmful downloads | None | |

## Questions only Anzeyl can answer

- [ ] Every fee a student may pay is on the page before they apply.
- [ ] Nobody is told on a call or on WhatsApp that a job is guaranteed, or that seats are running out when they aren't.
- [ ] An intern doesn't have to buy a course, or the page says so clearly.
- [ ] Every review, student name and photo is real, with written consent.
- [ ] Anyone who asks to stop messages is stopped the same day.
- [ ] After seven days, only people who ticked the updates box get sales calls or messages.
- [ ] The lawyer has said whether the e-commerce rules that start on 1 January 2027 apply to this site. They may ask for a
      yearly self-check and a certificate on the site.

## Signed

| Date | Name and role | What was checked | Changes needed |
| --- | --- | --- | --- |
| | | | |
