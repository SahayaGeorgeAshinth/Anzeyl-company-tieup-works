import type { ServiceContent } from "./types";

export const aiChatbot: ServiceContent = {
  answer: "An AI chatbot finds the answer in your own pages and documents, replies in plain words and shows where the answer came from. When it isn't sure, it passes the question to your team.",
  flow: {
    label: "Example", h: "A question your FAQ page doesn't answer", sub: "An invented furniture shop's website.",
    steps: [
      ["Visitor", "\"Will the oak table fit through a 75 cm door?\""],
      ["Bot", "Finds the table's product page and the delivery guide."],
      ["Bot", "\"The table top is 90 cm wide, but the legs come off. The packed box is 22 cm thick, so it fits.\" It links to both pages."],
      ["Visitor", "\"Can you hold one for me until Saturday?\""],
      ["Bot", "\"I can't reserve stock. Leave your number and the shop will call you.\""],
      ["Team", "Gets the number, the question and the whole chat."],
    ],
  },
  detail: [
    {
      h: "Two ways to use one", sub: "The same idea, but the risks are different.",
      cases: [
        { title: "For customers, on your website", rows: [["Reads", "Your public pages, product details, policies and guides"], ["Good at", "Delivery, sizes, how-to questions and finding the right page"], ["Passes on", "Prices not on the site, complaints, refunds and account questions"], ["Main risk", "A confident wrong answer that a customer relies on"]] },
        { title: "For staff, on your manuals and policies", rows: [["Reads", "Manuals, HR policies, price lists and past proposals"], ["Good at", "Finding the right clause fast, with a link to the page"], ["Passes on", "Anything the documents don't cover"], ["Main risk", "Showing someone a document they should not see"]] },
      ],
    },
    {
      h: "Who can see which document", sub: "For a staff assistant, settle this first. The bot should check the person's access before it searches, not after it has written an answer.",
      table: { caption: "Example access rules", head: ["Document", "Sales", "Service engineers", "HR"], rows: [["Product manuals", "Yes", "Yes", "No"], ["Price list", "Yes", "No", "No"], ["Leave and travel policy", "Yes", "Yes", "Yes"], ["Salary bands", "No", "No", "Yes"]] },
    },
    {
      h: "How a chatbot should be tested", sub: "Ask any vendor for these, including us. If there is no score, there was no test.",
      ordered: [
        "Write 50 or more real questions with answers your team has approved.",
        "Add 10 questions it should not answer. Some should be outside your documents, and some should ask for things it must refuse.",
        "Run all of them. Mark each answer right, wrong or \"I don't know\".",
        "Look hardest at the wrong ones. \"I don't know\" is a safe result. A wrong answer is not.",
        "Fix the documents first, then the bot. Many wrong answers come from two pages that disagree.",
        "Run the same list again after every change.",
      ],
    },
    {
      h: "Limits", sub: "Any AI chatbot has these, whoever builds it.",
      list: ["AI can give a wrong answer in a confident tone. Testing lowers the risk but does not remove it.", "Prices, medical, legal and account questions should go to a person, or be read from a system and never written by the AI.", "It knows only what you give it. If a policy is out of date, so is the answer.", "People will try to make it say silly things. It needs firm limits on topics, and a limit on messages per visitor so the bill can't run away."],
    },
  ],
  includes: [
    ["Your content, prepared", "Pages and files collected, repeats removed and out-of-date ones marked."],
    ["Answers with sources", "Each answer links to the page it came from, so people can check it."],
    ["\"I don't know\"", "A clear reply when the answer isn't in your content, followed by a handover."],
    ["Access rules", "For staff assistants, who can ask about what."],
    ["A chat log", "What people asked, what they got and what was missed."],
    ["An off switch", "One setting that turns the bot off and shows your contact details in its place."],
  ],
  needs: ["The pages and files it should answer from", "Someone who can say which version of a policy is right", "50 real questions from email, calls or chats", "Access to add the chat box to your website", "A person or inbox for questions the bot passes on"],
  costs: {
    moves: [
      ["State of your content", "Clean pages are quick. Hundreds of scanned files with old versions mixed in are not."],
      ["Access rules", "One public bot is simpler than a staff assistant with different rights for each team."],
      ["Connections", "Looking up a live order or stock count is extra work on top of answering from documents."],
      ["Languages", "Each one needs its own test list and a native reader."],
    ],
    once: ["Preparing the content", "Building the chat box, search and handover", "Writing the test list and running it"],
    ongoing: [["AI usage", "Goes up with the number of chats, their length and how much text is read for each answer"], ["Hosting", "Goes up with traffic and the number of documents"], ["Upkeep", "Goes up when your content changes often"]],
    notes: ["Ask for a monthly spending limit on the AI account, and for the account to be in your name. Then a busy month or a prank can't surprise you."],
  },
  notFor: [
    ["The same ten questions cover almost everything", "Write a good FAQ page. It is free to run, never makes things up and helps people find you on Google."],
    ["Your site gets few visitors", "Put a phone number and WhatsApp button where people can see them. Talk to every visitor yourself."],
    ["Your documents disagree with each other", "Fix them first. A bot will repeat the wrong one."],
  ],
  faq: [
    ["Which AI model does it use?", "It depends on the languages, the budget and where your data may go. A fair way to choose is to run your own test list on two or three models and compare the score and the cost. The model should be easy to change later."],
    ["Where does our data go?", "Usually the question and a few matching passages are sent to the AI provider, which sends back the answer. Ask any vendor for a simple drawing of this, the provider's name and the country the data is processed in."],
    ["Will our documents train public AI models?", "That is set by the provider's terms, and terms differ between free apps and paid business services. Read the current terms of the exact service before you share anything, and keep a copy."],
    ["Which languages can it handle?", "Many models can read and write Indian languages, but quality varies by language and topic. Launch a language only after a native reader has checked real answers in it."],
    ["How do we switch it off?", "There should be one setting your own team can use. The chat box should then show your phone number and WhatsApp in its place, so visitors are not left waiting."],
  ],
  contact: "Tell us what visitors ask you.",
  related: [
    ["WhatsApp chatbots", "/services/whatsapp-chatbot/", "If your customers prefer WhatsApp to your website"],
    ["Websites", "/services/website-development/", "Sometimes clearer pages do the job"],
    ["Document AI", "/services/document-ai/", "For reading forms and orders, not answering questions"],
  ],
};
