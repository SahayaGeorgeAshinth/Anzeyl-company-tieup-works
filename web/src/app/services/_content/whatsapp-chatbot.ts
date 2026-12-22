import { CHECKED, type ServiceContent } from "./types";

const META = "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing";
export const waCosts: ServiceContent["costs"] = {
  moves: [
    ["Number of tasks", "Answering questions is one job. Taking orders, payments or bookings are separate jobs, each with its own mistakes to handle."],
    ["Connections", "A bot that reads a Google Sheet is simpler than one that reads your billing software. Some software has no way in at all."],
    ["Languages", "Each language needs its own approved answers and its own round of testing."],
    ["Handover", "One phone at the counter is simple. Five staff with shifts and a shared inbox is more work."],
  ],
  once: ["Planning the conversations and writing the answers with you", "Setting up the business number and message templates", "Building, connecting and testing the bot"],
  ongoing: [
    ["Meta's message charges", "Goes up with the number of messages you send"],
    ["Hosting", "Goes up with traffic and stored chats"],
    ["AI usage, if the bot uses an AI model", "Goes up with long chats and long documents"],
    ["Provider fee, if you use one", "Set by the provider, on top of Meta's charges"],
    ["Upkeep", "Goes up when your prices, stock or rules change often"],
  ],
  notes: [
    `**What Meta charges now.** Since 1 October 2026 Meta charges for service messages, which are your normal replies to a customer. Each business number gets 1,000 delivered service messages free a month, and unused ones do not carry over. Utility messages, such as order updates, are now charged inside the 24-hour window too.`,
    `**Add a payment method before launch.** Without one, Meta delivers the 1,000 free service messages and then stops delivering them for that month.`,
    `**Messages after an ad can be free.** When someone messages you from a click-to-WhatsApp ad and you reply in time, a free window of up to 7 days can open.`,
    `**Rupee billing.** Meta set 31 December 2026 as the date for eligible businesses in India to move their accounts to rupees.`,
    `Source: [Meta's WhatsApp pricing page](${META}), checked ${CHECKED}. [Estimate your own bill with our calculator](/tools/whatsapp-cost-calculator/).`,
  ],
};

export const whatsapp: ServiceContent = {
  answer: "A WhatsApp chatbot answers common questions, takes booking or order details and passes the chat to a person when it should. We build it around your own answers and tools.",
  demo: "shop",
  flow: {
    label: "Example", h: "One chat, step by step", sub: "An invented clothes shop. The demo follows the same steps, so you can tap through it.",
    steps: [
      ["Customer", "Asks for a blue kurta in size L, and if it can arrive by Friday."],
      ["Bot", "Checks the stock sheet and the delivery days for that PIN code."],
      ["Bot", "Replies with the price and the delivery day. It says only what the sheet says."],
      ["Customer", "Asks for a discount."],
      ["Bot", "Has no rule for discounts, so it does not make one up. It passes the chat to a person."],
      ["Staff", "Sees the full chat, replies, and the bot stays quiet until staff hand it back."],
    ],
  },
  detail: [
    {
      h: "App, monthly tool or custom bot?", sub: "Most small shops should start in the first column. Move right only when the column you are in stops working.",
      table: {
        caption: "Three ways to handle WhatsApp chats", head: ["", "WhatsApp Business app", "Monthly chatbot tool", "Custom bot"],
        rows: [
          ["Good for", "A few chats a day, handled by one or two people", "Broadcasts, a shared inbox and simple menus", "Answers that need your own stock, bookings or rules"],
          ["You pay", "Nothing for the app", "A monthly plan, plus Meta's charges", "A one-time build, hosting and upkeep, plus Meta's charges"],
          ["Automatic replies", "Greeting, away message and saved quick replies", "Menus and keyword replies, and AI on some plans", "What you agree in the plan, tested on your questions"],
          ["Works with your software", "No", "Only the tools on its list, so check first", "Yes, if your software allows connections"],
          ["Main risk", "Chats get missed when you are busy", "You outgrow the plan, or its price goes up", "It needs someone to look after it"],
        ],
      },
    },
    {
      h: "What a bot can't do", sub: "Better to know these before you pay anyone.",
      list: [
        "It can't message people whenever it likes. More than 24 hours after a customer's last message, only templates that Meta has approved can be sent.",
        "It can't be right every time. Refunds, complaints, medical and legal questions should go to a person.",
        "It can't fix old information. If the stock sheet is wrong, the bot's answer is wrong.",
        "Voice notes, photos and messages that mix two languages need extra work and extra testing.",
      ],
    },
  ],
  includes: [
    ["Business number and Meta account", "The WhatsApp Business Platform set up in your own Meta business account, not a vendor's."],
    ["Message templates", "Order updates and reminders written and sent to Meta for approval."],
    ["Your answers", "Replies written from your own content, with one person on your side who approves them."],
    ["Handover to a person", "Clear rules for when the bot stops, and a full chat for the staff member who takes over."],
    ["Missed question log", "A list of every question the bot could not answer, so you know what to add next."],
    ["Test list", "Real customer questions with the right answers, checked before the bot goes live."],
  ],
  needs: ["A phone number for the bot", "Documents Meta may ask for to verify your business", "Your 30 most common customer questions, in the words customers use", "One person who can approve answers", "Access to the stock, order or booking list the bot will read"],
  costs: waCosts,
  notFor: [
    ["You get a few messages a day", "Use the free WhatsApp Business app. Set a greeting, an away message and quick replies. It takes an evening."],
    ["You only need broadcasts and a shared inbox", "A monthly tool is likely to cost less than a custom build."],
    ["You want a general AI assistant on WhatsApp", "Meta's [terms for the platform](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform) bar AI providers from offering one there as the main product. A bot for your own orders and bookings is a different thing."],
  ],
  faq: [
    ["Can I keep my current WhatsApp number?", "Often, but plan it first. Meta says a number already in use on WhatsApp has to be removed from it before it can be registered on the business platform. There is also a setup, done through a Meta partner, that keeps the WhatsApp Business app and the platform on one number with some features switched off. A separate number is the simplest way to start."],
    ["Can it answer in Kannada, Hindi or English?", "WhatsApp carries all three, and AI models can write in all three. That does not mean the answers are good. Before a language goes live, someone who reads it well should check a list of real questions and answers."],
    ["What happens when the bot does not know?", "It should say so, pass the chat to a person and record the question. A bot that guesses is worse than no bot, so test this before launch by asking things it should not know."],
    ["Who owns the number and the account?", "You should. Open the Meta business account in your company's name and give the developer access, which you can remove later. Ask any vendor to agree to this in writing."],
    ["How is customer data handled?", "Collect only what the task needs, such as a name and an order number. Decide who can read the chats, how long they are kept and how one customer's chats are deleted. Put those answers in the agreement before the build starts."],
  ],
  contact: "Tell us what customers keep asking.",
  related: [
    ["WhatsApp cost calculator", "/tools/whatsapp-cost-calculator/", "Estimate your monthly bill from your own message counts"],
    ["WhatsApp chatbot for clinics", "/services/whatsapp-chatbot/clinics/", "Bookings and reminders, and what the bot must never answer"],
    ["Website AI chatbots", "/services/ai-chatbot/", "Answers from your own pages and documents"],
  ],
};
