import { has } from "./facts";

// Names, titles and form topics for every service. The page text is in app/services/_content, so menus and forms that
// import this file stay small. Rendered by app/services/[slug]/page.tsx.
export interface Service {
  slug: string; name: string; problem: string; area: string; topic: string; seo: string; description: string; h1: string;
}
const all: Service[] = [
  { slug: "whatsapp-chatbot", name: "WhatsApp chatbots", problem: "Customers ask the same questions all day", area: "AI software", topic: "WhatsApp chatbot", seo: "WhatsApp Chatbot Development in Bengaluru", description: "See an example WhatsApp chatbot conversation, what a build includes, what Meta charges and when a ready-made tool is the better buy for your business.", h1: "WhatsApp chatbot development in Bengaluru" },
  { slug: "ai-chatbot", name: "Website AI chatbots", problem: "Visitors leave without an answer", area: "AI software", topic: "Website chatbot", seo: "AI Chatbot Development for Websites", description: "An AI chatbot that answers from your own pages and documents and hands over to your team. See how it is tested, what it costs to run and its limits.", h1: "AI chatbots that answer from your own content" },
  { slug: "document-ai", name: "Document AI", problem: "Orders, challans and forms typed in by hand", area: "AI software", topic: "Document AI", seo: "Document AI for Orders, Challans and Forms", description: "Stop typing purchase orders, delivery challans and forms by hand. See how document AI reads, checks and asks a person to approve before saving.", h1: "Document AI for orders, challans and forms" },
  { slug: "workflow-automation", name: "Workflow automation", problem: "Reports and follow-ups eat your week", area: "AI software", topic: "Workflow automation", seo: "Business Workflow Automation in Bengaluru", description: "Connect Tally, Excel, WhatsApp, IndiaMART and your CRM so leads, reports and follow-ups move on their own. See the options and their limits.", h1: "Workflow automation for leads, accounts and reports" },
  { slug: "custom-software", name: "Custom software", problem: "Off-the-shelf tools don't fit how you work", area: "Custom software", topic: "Custom software", seo: "Custom Software Development in Bengaluru", description: "Custom order, booking and staff software when ready-made tools do not fit. See how scoping, milestones and handover work, and when not to build.", h1: "Custom software for work that ready-made tools do not fit" },
  { slug: "website-development", name: "Websites", problem: "Hard to find online, and few enquiries", area: "A website or app", topic: "Website", seo: "Website Development in HSR Layout, Bengaluru", description: "Business websites and online stores built around calls, bookings or sales. See what is included, what renews each year and what we need from you.", h1: "Websites built to bring calls, bookings or sales" },
  { slug: "mobile-app-development", name: "Mobile apps", problem: "Not sure if you need an app", area: "A website or app", topic: "Mobile app", seo: "Android and iOS App Development in Bengaluru", description: "Find out if you need an app or a website first, what a small first version includes and which yearly costs to plan for before you pay anyone.", h1: "Do you need an app? Start with the smallest version that proves it" },
];
// The apps page exists only while Anzeyl says it builds apps. If that changes, take the slug out of SERVICES in scripts/articles.mjs too.
export const services = all.filter((s) => s.slug !== "mobile-app-development" || has("buildsMobileApps"));
export const getService = (slug: string) => services.find((s) => s.slug === slug);
