import { fact, has } from "@/lib/facts";
import type { ServiceContent } from "./types";

// Promises about how we work appear only when content/facts.json has them.
const terms = [
  has("writtenQuoteFirst") && "A written quote before any work starts",
  fact("paymentMilestones"), fact("codeOwnership"), fact("supportPeriod"),
].filter((t): t is string => typeof t === "string");

export const customSoftware: ServiceContent = {
  answer: "Custom software is worth paying for when your work has rules that no ready-made tool follows. If Zoho, Tally or a well-kept sheet can do the job, use that.",
  flow: {
    label: "Example", h: "An order, before and after", sub: "An invented distributor with 30 shops, three delivery boys and one busy WhatsApp group.",
    steps: [
      ["Before", "Shops send orders on WhatsApp. Someone types them into Excel at night. Two shops get the wrong items each week."],
      ["Shop", "Now places the order on a phone, from a list with its own agreed prices."],
      ["System", "Stops an order that goes past the shop's credit limit and asks the owner."],
      ["Owner", "Says yes or no from a phone."],
      ["Godown", "Gets one packing list for each route, not thirty chats."],
      ["System", "Records the delivery and shows who still owes money."],
    ],
  },
  detail: [
    {
      h: "Build or buy?", sub: "Read across. If most of your answers are in the middle column, buy.",
      table: {
        caption: "Ready-made or custom", head: ["", "Ready-made is enough", "Custom starts to make sense"],
        rows: [["People using it", "One to five, doing similar work", "Several teams that need different screens"], ["Your rules", "Standard billing, stock, leads or leave", "Special prices, approvals or steps that every tool gets wrong"], ["Connections", "None, or ones the tool already offers", "Machines, old software or partners the tool can't reach"], ["Workarounds", "A few, and people are fine with them", "Staff keep a second sheet because the tool can't do it"], ["How sure you are", "Still changing how you work", "The process has been steady for months"]],
      },
      after: "A good middle way is to keep Tally or Zoho for what it does well and build only the missing part.",
    },
    {
      h: "The kind of system this means", sub: "Examples of what can be built. These are not client projects.",
      pairs: [["Order management", "Orders, prices for each customer, packing lists and dues"], ["Distributor dashboard", "Stock and sales across areas, with who has not ordered lately"], ["Booking system", "Slots, deposits, reminders and changes"], ["Staff portal", "Attendance, leave, documents and requests in one place"]],
    },
    {
      h: "A brief that gets you a fair quote", sub: "One page is enough. Send the same page to every vendor, so you can compare the answers.",
      copy: { label: "Example brief for an invented business", text: `EXAMPLE: Sri Lakshmi Traders (invented), wholesale groceries, 9 staff

The problem
Orders come in on WhatsApp and are typed into Excel at night. We send about two wrong deliveries a week.

Who does it today
Two people, about two hours every evening.

What we use now
WhatsApp, Excel and TallyPrime on one office computer.

What "working" looks like
- Shops order by themselves from a phone, with their own prices.
- The owner approves any order above the credit limit.
- The godown gets one packing list per route by 7 pm.
- Bills still go into Tally, approved by our accountant.

Not needed now
Online payment, salesman tracking, an app in the app stores.

Deadline
Before the festival season. Two routes first, then the rest.

Who decides
The owner. The accountant tests it for two hours a week.` },
      after: "[Write your own with the brief builder](/tools/project-brief/). It asks one question at a time and nothing is sent unless you choose to send it.",
    },
    ...(terms.length ? [{ h: "What we put in writing", list: terms }] : []),
    {
      h: "Protect yourself, whoever you hire", sub: "Ask for these in the agreement. A good vendor won't mind.",
      list: ["Payments tied to parts you can open and try, not to dates.", "The source code, hosting, domain and store accounts in your company's name once you have paid.", "A list of what is **not** included.", "How changes are priced, and who can approve one.", "How long faults are fixed free after launch, and what counts as a fault.", "What you receive if either side stops halfway."],
    },
    { h: "What the work costs you now", sub: "Do this before you ask for a quote. It tells you how much is worth spending.", tool: "typing-cost" },
  ],
  includes: [
    ["Scope", "A list of screens, rules and reports, and what is left out."],
    ["Working versions to try", "Parts you can use with your own data while the rest is being built."],
    ["Roles and access", "Who can see, change and approve what."],
    ["Your old data", "Customers, items and opening balances moved in and checked."],
    ["Backups", "Automatic copies, and a test that they can be restored."],
    ["Handover notes", "Where it runs, how to add a user and what to do when something fails."],
  ],
  needs: ["One person who can decide, for two or three hours a week", "Real examples: orders, bills and the sheet you use now", "The exceptions, and who handles them", "A list of the software it must connect to", "A first version you would be happy with, even if it does only one job"],
  costs: {
    moves: [
      ["Different kinds of user", "Shops, staff, drivers and owners each need their own screens and access."],
      ["Rules and approvals", "Every \"except when\" has to be built and tested."],
      ["Connections", "Tally, payment, SMS and machines each add work and one more thing to look after."],
      ["Moving old data", "Clean sheets are quick. Five years of mixed spellings are not."],
      ["Working offline", "Software that must run without internet is a bigger job."],
    ],
    once: ["Scoping and screens", "Building, testing and connecting", "Moving data and training the people who will use it"],
    ongoing: [["Hosting and backups", "Goes up with users and stored files"], ["Upkeep", "Security updates, and changes in services you connect to"], ["SMS, email or WhatsApp messages", "Goes up with volume"], ["Changes you ask for", "Up to you, so agree the rate first"]],
    notes: ["Ask every vendor if the quote includes GST, and compare quotes only after you know."],
  },
  notFor: [
    ["A ready-made tool does most of what you need", "Buy it. Change a small habit to fit the tool, and keep the money."],
    ["Nobody can give two or three hours a week to test", "Wait until someone can. Software built without its users is the usual way this money is lost."],
    ["Your buyer needs an ISO or SOC 2 certified vendor", "Ask for the certificate before anything else. We don't claim one on this site."],
  ],
  faq: [
    ["Who owns the code?", "Whatever the signed agreement says, so read that part first. Ask for the source code, accounts and data to be yours once you have paid, in writing."],
    ["What if we stop halfway?", "This is why payments should follow finished parts. If the project stops, you should keep the parts you paid for, with the code and access. Agree this before you start."],
    ["Can you take over another developer's project?", "It depends on what you can still reach: the source code, the server, the database, the domain and any app store accounts. Collect that list first. Sometimes repair is sensible, and sometimes only the data is worth keeping."],
    ["Is GST charged on software?", "Ask for it as a separate line in the quote, with the vendor's GSTIN if it is registered. Your accountant can tell you if you can claim it back."],
    ["How are changes priced?", "Small changes are part of any project. Agree a rate and one person who approves, and get each change in writing before it is built. Most fights about software money start with a change nobody wrote down."],
  ],
  contact: "Tell us what your tools get wrong.",
  related: [
    ["Project brief builder", "/tools/project-brief/", "Write a clear one-page brief you can send to anyone"],
    ["Workflow automation", "/services/workflow-automation/", "Connect what you have before you replace it"],
    ["How we built our learning portal", "/work/learning-portal/", "A real system of ours that you can open and test"],
  ],
};
