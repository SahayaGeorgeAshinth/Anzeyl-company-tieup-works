import { CHECKED, type ServiceContent } from "./types";

export const workflow: ServiceContent = {
  answer: "Workflow automation moves information between the tools you already use, so nobody has to copy it by hand. A person still approves anything that touches money or a customer.",
  flow: {
    label: "Example", h: "An IndiaMART lead gets a first reply", sub: "One job, start to finish, including what happens when it breaks.",
    steps: [
      ["IndiaMART", "A buyer sends an enquiry. IndiaMART's Push API sends it to your system."],
      ["System", "Checks if the phone number is already in your CRM, then adds or updates the contact."],
      ["System", "Picks the salesperson by product or area and tells them."],
      ["Salesperson", "Gets a suggested first reply, edits it if needed and sends it."],
      ["System", "Reminds them the next day if the lead has no update."],
      ["Owner", "Gets an alert if no lead has arrived for a day, which often means the link is broken."],
    ],
  },
  detail: [
    {
      h: "Three jobs worth automating", sub: "Each one has a trigger, a person who approves and a plan for when it fails. Ask for all of these in any quote.",
      cases: [
        { title: "IndiaMART lead to CRM", rows: [["Starts when", "A buyer enquires on IndiaMART"], ["Steps", "Check for a repeat, save to the CRM, tell the right salesperson, suggest a reply"], ["Who approves", "The salesperson sends the reply"], ["If it fails", `[IndiaMART says](https://help.indiamart.com/knowledge-base/integration-of-indiamarts-lead-manager-crm-push-api-with-third-party-crms-real-time-push-of-leads) it turns the Push API off when your system does not accept leads for more than 48 hours in a row. The service is for paid sellers, and you set it up yourself. Checked ${CHECKED}.`]] },
        { title: "Won deal to a Tally entry", rows: [["Starts when", "A deal is marked won in the CRM"], ["Steps", "Match the customer to a Tally ledger, prepare the voucher, hold it for approval"], ["Who approves", "Your accountant, before it is posted"], ["If it fails", `The entry waits in a list. [Tally's guide](https://help.tallysolutions.com/pre-requisites-for-integrations/) says TallyPrime must be running and have a company loaded. If that computer is off, nothing can be posted. Checked ${CHECKED}.`]] },
        { title: "Monday report from Excel files", rows: [["Starts when", "Branch files arrive in a shared folder"], ["Steps", "Check that every branch sent its file, combine them, compare with last week, make the report"], ["Who approves", "One person looks at it before it goes out"], ["If it fails", "A missing or changed file is named in the message. The report does not go out with a gap nobody notices."]] },
      ],
    },
    {
      h: "Do these yourself first", sub: "You may already have what you need.",
      table: {
        caption: "What common tools already do", head: ["Job", "Tool", "How"],
        rows: [
          ["Combine many Excel files of the same shape", "Excel", `Use [From Folder in Power Query](https://support.microsoft.com/en-us/excel/import-data-from-a-folder-with-multiple-files-power-query), then refresh each week`],
          ["Put many entries into Tally at once", "TallyPrime", "[Import vouchers from an Excel file](https://help.tallysolutions.com/import-data-using-any-excel-file/)"],
          ["Collect the same details from many people", "Google Forms and Sheets", "One form, answers in one sheet"],
          ["Remind staff about follow-ups", "The CRM you already pay for", "Look for tasks, reminders or workflow rules in its settings"],
          ["Answer the same WhatsApp questions", "WhatsApp Business app", "Quick replies and an away message"],
        ],
      },
      after: `Help pages checked ${CHECKED}.`,
    },
    { h: "What the job costs you now", sub: "If the answer is small, leave it as it is.", tool: "typing-cost" },
  ],
  includes: [
    ["A map of the job", "Every step as it is done today, including the exceptions people handle from memory."],
    ["One automation first", "The smallest useful one, running for real before the next is started."],
    ["An error log you can read", "What failed, when, and what to do, in plain words and not in code."],
    ["An off switch", "A way to stop it and go back to doing the job by hand the same day."],
    ["Approval steps", "A person says yes before money, stock or a customer message moves."],
    ["Notes", "Which accounts it uses, where it runs and what to change when a password changes."],
  ],
  needs: ["Someone who does the job today, for an hour or two", "A few real examples, including ones that went wrong", "Logins or permission to connect each tool", "A decision on who approves what", "The name of the person who gets the error alerts"],
  costs: {
    moves: [
      ["Number of tools", "Every tool you connect is one more thing that can change or stop."],
      ["How open each tool is", "Some have a proper connection for other software. Some need a paid plan first, and some have none."],
      ["Exceptions", "The usual case is quick to build. The odd cases take most of the time."],
      ["Desktop or cloud", "Tally on an office computer needs a small connector there, and that computer has to be on."],
    ],
    once: ["Mapping the job and agreeing the rules", "Building and connecting the first automation", "Running it beside the manual way until you trust it"],
    ongoing: [["Hosting", "Usually small, and goes up with volume"], ["Plans on the tools you connect", "Some charge extra for connections or for each run"], ["Upkeep", "Goes up when a connected service changes"], ["AI usage, only if a step needs it", "Many automations need no AI at all"]],
  },
  notFor: [
    ["The steps change every week", "Settle the process first. Automating it now means paying to rebuild it."],
    ["The job takes under an hour a week", "Leave it. The upkeep would cost more than the job."],
    ["Nobody will read the alerts", "An automation that nobody watches fails quietly. Pick the person before you build."],
  ],
  faq: [
    ["Do we need to change our software?", "Usually not. The aim is to connect what you have. If a tool has no way to connect, the choices are an export file, a different plan or a different tool, and you should hear that before paying."],
    ["What if the internet drops?", "Cloud steps wait and run again. Anything on an office computer, such as desktop Tally, waits until that computer is back online. A good setup never posts the same entry twice after a break."],
    ["Who fixes it when a connected service changes?", "Agree this in writing before the build. Services change how they connect without asking you, so any quote should say who watches for it, how fast they act and what it costs."],
    ["Do we need AI for this?", "Often no. Moving a lead from one place to another needs plain rules. AI helps when a step means reading free text or documents."],
  ],
  contact: "Tell us which job you copy and paste.",
  related: [
    ["Document AI", "/services/document-ai/", "When the information starts on paper or in a PDF"],
    ["WhatsApp chatbots", "/services/whatsapp-chatbot/", "Replies and bookings where your customers already are"],
    ["Custom software", "/services/custom-software/", "When connecting tools is no longer enough"],
  ],
};
