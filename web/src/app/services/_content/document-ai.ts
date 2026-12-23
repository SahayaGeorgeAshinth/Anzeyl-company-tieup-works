import { CHECKED, type ServiceContent } from "./types";

export const documentAi: ServiceContent = {
  answer: "Document AI reads a photo or PDF, pulls out the fields you need, checks them and asks a person to approve before anything is saved. It is most useful for documents that ready-made bill tools don't handle.",
  flow: {
    label: "Example", h: "A purchase order, from photo to entry", sub: "The company, numbers and order are invented.",
    steps: [
      ["Supplier", "Sends a photo of purchase order PO-1187 on WhatsApp or email."],
      ["System", "Reads the fields: order number, GSTIN, items, quantity, rate and total."],
      ["System", "Checks the sums and the GSTIN format, and looks for the same order number in your list."],
      ["System", "Marks the handwritten quantity as doubtful, because it could be 120 or 126."],
      ["Person", "Looks at that one field next to the photo, picks 120 and approves."],
      ["System", "Saves the entry and keeps the photo with it, along with who approved it and when."],
    ],
  },
  detail: [
    {
      h: "What the person sees", sub: "The approval screen for the same order. Only one line needs attention.",
      table: {
        caption: "Example purchase order PO-1187", head: ["Field", "What was read", "Check", "Result"],
        rows: [["Order number", "PO-1187", "Found in the order list", "Passed"], ["Supplier GSTIN", "29AAAAA0000A1Z5", "15 characters in the right pattern", "Passed"], ["Quantity (handwritten)", "120, or maybe 126", "120 x Rs 45 fits the total, 126 does not", "Ask a person"], ["Amount before GST", "Rs 5,400", "120 x Rs 45", "Passed"], ["GST at 18%", "Rs 972", "18% of Rs 5,400", "Passed"], ["Total", "Rs 6,372", "Rs 5,400 + Rs 972", "Passed"]],
      },
      after: "A format check shows that a GSTIN is written correctly. It does not show that the number is real or active. That needs a lookup on the GST portal.",
    },
    {
      h: "Ready-made tool or custom reader?", sub: "Ordinary bills are a solved problem. Pay for a custom reader only where the cheap tools stop.",
      table: {
        caption: "Which documents need what", head: ["Your documents", "Try first", "A custom reader makes sense when"],
        rows: [
          ["Purchase bills into Tally", `A ready-made tool. [TaskAutomate](https://taskautomate.io/pricing) lists Rs 499 a month for 50 bills, plus GST (checked ${CHECKED}).`, "Rarely"],
          ["Purchase orders", "The import option in your own software", "Item names and codes on the order don't match yours"],
          ["Delivery challans and job cards", "A form your staff fill in on a phone", "The paper comes from other companies and you can't change it"],
          ["Handwritten forms", "Changing the form to tick boxes", "The form can't change and there are many a day"],
          ["Matching order, challan and bill", "A sheet, for a few a week", "Mismatches cost you money and are found too late"],
        ],
      },
    },
    {
      h: "Test any document reader before you pay", sub: "This works for a tool you buy and for a system someone builds, including us.",
      ordered: [
        "Pick 50 typical documents. Include the bad ones: creased, handwritten, photographed at an angle. Cover private details.",
        "Type the right answers for the fields that matter into a sheet.",
        "Decide what score is good enough before you see any result.",
        "Run the 50 documents and count the wrong fields.",
        "Count separately the wrong fields that were **not** marked as doubtful. These are the dangerous ones, because nobody will look at them.",
      ],
    },
    { h: "What typing by hand costs you", sub: "Use your own numbers. They stay in this page unless you choose to send them.", tool: "typing-cost" },
  ],
  includes: [
    ["Reading rules for your formats", "Which fields to read on each document type, and what each one is called in your system."],
    ["Checks", "Sums, dates, GSTIN format, duplicates and a match against your own list."],
    ["Approval screen", "The document on one side, the fields on the other, and doubtful ones marked."],
    ["Error list", "What was corrected and how often, so the rules can improve."],
    ["Export", "Entries sent to your software or to an Excel file it can import."],
    ["A record", "The original file kept with the entry, with who approved it."],
  ],
  needs: ["Typical documents of each kind, with private details covered", "The right answers for a test batch", "The name and version of the software the entries go into", "One person who knows what a wrong entry looks like", "Your rule for who may approve what"],
  costs: {
    moves: [
      ["Number of formats", "One supplier's printed order is easy. Forty suppliers with forty layouts take longer to test."],
      ["Handwriting and photo quality", "More doubtful fields means more checking, by the system and by people."],
      ["Matching", "Reading a challan is one job. Matching it to an order and a bill is another."],
      ["Where entries go", "An Excel export is simple. Writing straight into your accounts software needs more care."],
    ],
    once: ["Collecting typical documents and agreeing the fields", "Reading rules, checks and the approval screen", "Connecting to your software and testing on real documents"],
    ongoing: [["AI usage", "Goes up with the number of pages and with long documents"], ["Hosting and file storage", "Goes up with how many files you keep and for how long"], ["Upkeep", "Goes up when new formats arrive"], ["Your own staff time", "Someone still approves entries, so count it"]],
  },
  notFor: [
    ["You only need purchase bills in Tally", "Buy a ready-made tool. A custom build can't beat that price."],
    ["You get a few documents a day", "Typing is cheaper. Use the calculator above to check."],
    ["You want no person to look at the entries", "We would not advise it. Money and stock entries need an approval step."],
  ],
  faq: [
    ["Can it read handwriting?", "Clear handwriting in a fixed box often reads well. Joined writing, corrections and faint carbon copies often don't. Those fields should be marked for a person, so test on your worst documents."],
    ["Can it read Kannada and Hindi documents?", "Printed text in both can be read. How well depends on the font, the photo and mixed languages on one page. Include such documents in your test batch and have someone who reads the language check the result."],
    ["How accurate is it?", "There is no honest single figure. It depends on your documents. The number to ask for is how many wrong fields were not marked as doubtful, measured on your own files."],
    ["Where are the files stored?", "That is a choice you make before the build: which cloud, which country, who has access and when files are deleted. If an outside AI service reads the pages, ask to see its current terms on storage and training."],
    ["What happens when it reads something wrong?", "The checks catch some mistakes, the approval step catches more, and the original stays with the entry so it can be corrected later. Every correction goes into the error list."],
  ],
  contact: "Tell us which documents your team types in.",
  related: [
    ["Workflow automation", "/services/workflow-automation/", "Move the approved entries, reports and follow-ups on their own"],
    ["Custom software", "/services/custom-software/", "When the entries need a system of their own"],
    ["Project brief builder", "/tools/project-brief/", "Write down what you need before you ask anyone for a quote"],
  ],
};
