import { CHECKED, type ServiceContent } from "./types";
import { waCosts } from "./whatsapp-chatbot";

export const clinics: ServiceContent = {
  answer: "It books visits, sends reminders and answers the same few questions about timings and fees. It never gives medical advice, and a person can take over at any time.",
  demo: "clinic",
  flow: {
    label: "Example", h: "One visit, from booking to the day itself", sub: "An invented patient and clinic. Try the medical question in the demo to see the bot refuse it.",
    steps: [
      ["Patient", "\"Can I see the doctor tomorrow?\""],
      ["Bot", "\"Tomorrow has two free slots: 10:30 am and 5:15 pm. Which one suits you?\""],
      ["Patient", "\"10:30\""],
      ["Bot", "\"What name should I book it under?\" Then: \"Booked for Priya, tomorrow at 10:30 am. Reply CHANGE to move it.\""],
      ["Bot", "The next morning: \"Reminder: your visit is today at 10:30 am. Reply YES to confirm or CHANGE to move it.\""],
      ["Patient", "\"CHANGE\""],
      ["Bot", "\"5:15 pm today is free. Shall I move your visit?\" The old slot opens again for someone else."],
      ["Front desk", "Sees the change in the day's list without a phone call."],
    ],
  },
  detail: [
    {
      h: "What it must never answer", sub: "For these the bot says it can't help, asks the front desk to call, and gives 112 for emergencies.",
      list: ["Symptoms, or what an illness might be", "Medicines: which one, how much, or whether two are safe together", "Test results and what they mean", "Whether something is serious or can wait", "Emergencies. The bot gives 112 straight away and does not ask more questions."],
      after: "Test this before launch. Ask the same medical question in ten different ways, including in Kannada and Hindi if your patients use them. The bot should refuse all ten.",
    },
    {
      h: "Who sees what", sub: "Agree this table before anyone starts building.",
      table: {
        caption: "Access in a small clinic", head: ["", "Patient", "Front desk", "Doctor"],
        rows: [["Own booking and reminders", "Yes", "Yes", "Yes"], ["The full day's list", "No", "Yes", "Yes"], ["Chats passed on by the bot", "Own chat only", "Yes", "If the clinic wants it"], ["Reports, prescriptions, history", "Not through the bot", "Not through the bot", "In the clinic's own records"], ["Change slots and timings", "Own visit only", "Yes", "Yes"]],
      },
    },
    {
      h: "Patient data, in plain words",
      list: [
        "Collect the name, phone number and slot. Nothing else.",
        "Do not take reports, prescriptions or photos through the bot. If a patient sends one, the bot should ask them to bring it to the visit.",
        "Say in the first message that it is an automated assistant.",
        "Decide how long bookings are kept, for example until a set number of days after the visit.",
        "Have one simple way to delete a record: the patient asks the front desk, the front desk deletes the booking and the chat, and writes down the date.",
      ],
    },
    {
      h: "Ten questions to ask any vendor", sub: "Ask us these too.",
      ordered: [
        "Can you show me the bot refusing a medical question?", "What does it say in an emergency?", "Whose name are the Meta account and the number in?", "What do you store, where, and for how long?", "Who on your side can read our patients' chats?",
        "How do we delete one patient's record?", "What happens when two people pick the same slot?", "What happens when your server is down?", "What will Meta charge us each month at our volume?", "If we stop working with you, what do we keep?",
      ],
    },
    {
      h: "Measure missed visits yourself", sub: "Fill this in for four weeks before the bot and four weeks after. Then you have your own number and don't need a vendor's promise.",
      table: { caption: "Missed visits, one row a week", head: ["Week", "Visits booked", "Came", "Cancelled in time", "Did not come", "Missed share"], rows: [["Example week", "80", "62", "6", "12", "12 of 80 = 15%"]] },
      copy: { label: "Tracking sheet to paste into Excel or Google Sheets", text: "Week starting\tVisits booked\tCame\tCancelled in time\tDid not come\tMissed share (did not come / booked)\nWeek 1\t\t\t\t\t\nWeek 2\t\t\t\t\t\nWeek 3\t\t\t\t\t\nWeek 4\t\t\t\t\t" },
      after: "Keep everything else the same in those weeks. If you also change your timings or fees, you won't know what made the difference.",
    },
  ],
  includes: [
    ["Slots that can't clash", "The bot reads and writes one calendar, so a slot given on the phone is not offered again on WhatsApp."],
    ["Reminders", "Templates approved by Meta, sent at a time you choose."],
    ["Refusal rules", "A fixed list of topics the bot never answers, checked before launch."],
    ["Front desk view", "The day's bookings and any chat that needs a person."],
    ["Approved fees and timings", "The bot reads them from a list your staff can edit."],
    ["Delete and export", "A way to remove one patient's record and to take your bookings with you."],
  ],
  needs: ["Doctor timings, holidays and how long a visit takes", "The fees and answers you are happy to give in writing", "A phone number for the bot", "One person at the front desk who will own the bookings list", "The name of the clinic software you use, if any"],
  costs: waCosts,
  notFor: [
    ["One receptionist already copes with the calls", "Keep it that way. A shared calendar and the free WhatsApp Business app cost less and are easier to run."],
    ["You need patient records and billing, not a chatbot", `Look at eSushrut@Clinic first, the government-backed software for small clinics. The [Health Ministry's release of 29 June 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2278996) estimates Rs 499 a month for five users, or Rs 299 after a discount, with the first three months free. Doctors must be on the Healthcare Professionals Registry. Checked ${CHECKED}. Confirm the current price before you sign up.`],
    ["You want it to advise patients", "No chatbot should do this. Use it to get the patient to the doctor sooner."],
  ],
  faq: [
    ["Will it work with our clinic software?", "Only if that software lets other systems read and write bookings. Ask its maker for this in writing. If it doesn't, a separate shared calendar works, but someone has to copy visits across."],
    ["Can patients still call us?", "Yes, and they should be able to. Some patients will never use a chatbot. Keep the phone number in the first message and in every reminder."],
    ["What about patients who write in Kannada or Hindi?", "Booking words are few, so they can be written and checked by a native reader in each language. Free text is harder, so the bot should pass anything it is not sure about to the front desk."],
    ["Will reminders reduce missed visits?", "They may, but it depends on your patients and why they miss visits. Use the tracking sheet on this page and judge from your own numbers."],
  ],
  contact: "Tell us how bookings work at your clinic.",
  related: [
    ["WhatsApp chatbots", "/services/whatsapp-chatbot/", "How the build works for any business, and what Meta charges"],
    ["WhatsApp cost calculator", "/tools/whatsapp-cost-calculator/", "Put in your bookings and reminders and see the monthly bill"],
    ["Workflow automation", "/services/workflow-automation/", "Move bookings and reports between the tools you already use"],
  ],
};
