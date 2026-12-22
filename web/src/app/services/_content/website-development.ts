import { CHECKED, type ServiceContent } from "./types";

export const website: ServiceContent = {
  answer: "A business website has one main job: a call, a booking or a sale. We build the pages around that job, so a visitor can act on it quickly from a phone.",
  flow: {
    label: "Example", h: "From a search to a phone call", sub: "An invented water purifier repair shop in HSR Layout.",
    steps: [
      ["Customer", "Searches on a phone for purifier repair nearby and opens the site."],
      ["Page", "Loads fast on mobile data and says what is repaired, where, and the visiting charge."],
      ["Customer", "Taps Call. There is no menu to open and no number to copy."],
      ["Page", "Offers a short form too, for people who can't talk right now."],
      ["Shop", "Gets the name, the number and the page the enquiry came from."],
      ["Owner", "Counts calls and enquiries each month, not visits."],
    ],
  },
  detail: [
    {
      h: "Choose by goal", sub: "Pick one main goal. A site that tries to do all three does none of them well.",
      table: {
        caption: "What each kind of site needs", head: ["Goal", "Pages", "Features", "What you supply"],
        rows: [["Get calls", "Home, one page for each service, area served, contact", "One-tap call and WhatsApp, a short form, map link", "Services, prices or visiting charge, real photos, hours"], ["Take bookings", "The same, plus a page for each thing people book", "A calendar, confirmation, reminders, change and cancel", "Slots, rules for late changes, who confirms"], ["Sell online", "Home, categories, product pages, delivery and returns", "Cart, payment, order updates, stock", "Product photos, prices, stock, delivery areas, a returns policy"]],
      },
    },
    {
      h: "Test this website on your phone", sub: "This site is our own work, so you can check it before you talk to us.",
      ordered: ["Turn off Wi-Fi and open the home page on mobile data. Count the seconds.", "Find the call and WhatsApp buttons. They should be under your thumb.", "Open the [learning portal](/work/learning-portal/) and try a [practice question](/practice/). No account needed.", "Turn your phone sideways and make the text bigger. Nothing should break.", "Now do the same with the last site you were shown by another vendor."],
      after: "You can also paste any address into Google's free [PageSpeed Insights](https://pagespeed.web.dev/) and compare.",
    },
    {
      h: "What we don't promise", 
      list: ["**A Google ranking.** Nobody controls that. A clear, fast site with useful pages gives you a fair chance.", "**A number of enquiries.** That depends on demand, your prices, your reviews and how fast you call back.", "**Results without your help.** Real photos and real prices do more than any design, and only you have them."],
    },
  ],
  includes: [
    ["Pages planned around the goal", "Each page has one clear next step."],
    ["Phone first", "Designed and checked on small screens before large ones."],
    ["Enquiry form that saves", "Every enquiry is stored and sent to you, so a missed email doesn't lose it."],
    ["Basics for search", "Clear titles, descriptions, a sitemap and business details that search engines can read."],
    ["Counting", "Calls, WhatsApp taps and forms counted, so you know what works."],
    ["Editing", "A way to change prices, photos and text, agreed before the build."],
  ],
  needs: ["Your one main goal", "Real photos of your work, shop or team", "Prices, or how you work out a price", "The login for your domain, if you have one", "One person who can approve text and design"],
  costs: {
    moves: [
      ["Number of different pages", "Ten pages with one layout cost less than five that are all different."],
      ["Booking or selling", "Both add rules, payments and testing."],
      ["Text and photos", "It is quicker if they are ready. Writing them is a job of its own."],
      ["An old site", "Pages people already find on Google should be kept or redirected, one by one."],
    ],
    once: ["Planning, text and design", "Building and testing", "Moving an old site, if there is one"],
    every: "Every year",
    ongoing: [["Domain name", "Renews every year. Check the renewal price, not only the first-year offer."], ["Hosting", "Goes up with traffic, or for a store"], ["Business email", "Usually charged for each mailbox"], ["Payment gateway fees", "A share of each online payment, if you sell or take deposits"], ["Upkeep", "Updates, backups and small changes"]],
    notes: [
      `**The planned UPI fee.** NPCI has announced a 0.4% merchant fee on UPI payments above Rs 2,000, with a cap of Rs 300 on payments of Rs 75,000 or more. It was due on 15 October 2026. On 13 October NPCI [moved it to after Diwali](https://www.npci.org.in/uploads/UPI_MDR_on_Select_Merchant_Transactions_Shall_be_Implemented_Post_Diwali_4c9cdd77d5.pdf), on a date still to be announced. We found no start date when we checked on ${CHECKED}.`,
      `Small merchants who receive up to Rs 1 lakh a month through UPI QR stay at zero, and customers can't be charged. See [NPCI's questions and answers](https://www.npci.org.in/uploads/FA_Qs_Merchant_Discount_Rate_MDR_on_Select_UPI_P2_M_Transactions_Updated_15_October_2026_a1f433513f.pdf), and ask your payment gateway what it will charge you.`,
    ],
  },
  notFor: [
    ["A Google Business Profile and WhatsApp bring enough work", "Stay with them. Both are free. Add photos and ask happy customers for reviews."],
    ["You sell a few products and want to start this week", "Use a ready-made store builder and see if people buy. Build your own when the builder holds you back."],
    ["You have no photos, prices or time to give", "Wait. A site with stock photos and no prices rarely brings calls."],
  ],
  faq: [
    ["Who owns the domain?", "You should. Register it with your own email and card, and give the developer access. If someone else registered it for you, ask for it to be moved to your account now, before you need it."],
    ["Can I edit the site myself?", "It depends on how it is built, so say what you want to edit before work starts. Prices, photos and text are easy to plan for. Changing the layout is a different job."],
    ["How long does it take?", "Mostly it depends on when the text and photos are ready and how fast someone approves them. Ask for a date for each part, not one date for everything."],
    ["What about the content on my old site?", "Keep the pages that bring visitors and send each old address to its new page. If you skip this, you can lose the places you already have on Google."],
    ["Will my site show up on Google?", "It can be found once Google has read it, and that can take days or weeks. Where it shows up depends on competition, your content and your reviews. Be careful with anyone who guarantees a position."],
  ],
  contact: "Tell us what the website should bring you.",
  related: [
    ["Mobile apps", "/services/mobile-app-development/", "Find out if you need an app as well"],
    ["Website AI chatbots", "/services/ai-chatbot/", "For sites where visitors ask many different questions"],
    ["Project brief builder", "/tools/project-brief/", "Write down what you need before you ask anyone for a quote"],
  ],
};
