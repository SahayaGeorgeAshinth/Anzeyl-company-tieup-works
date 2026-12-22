import { CHECKED, type ServiceContent } from "./types";

export const mobileApp: ServiceContent = {
  answer: "Many businesses that ask for an app need a good mobile website first. If you do need an app, build the smallest version that shows people will use it, then add to it.",
  flow: {
    label: "Example", h: "How to decide in four questions", sub: "Stop at the first answer that fits you.",
    steps: [
      ["Question 1", "Will people use it less than once a month? Build a **website**. Few people install an app for that."],
      ["Question 2", "Do they come back often, but only to read, order or book? Build an **installable web app**. It opens from the home screen and needs no app store."],
      ["Question 3", "Does it need to work without internet for hours, track location in the background or talk to a device over Bluetooth? Build a **store app**."],
      ["Question 4", "Do your customers expect to find you in the app store, and have you tested the idea already? Build a **store app**, starting small."],
    ],
  },
  detail: [
    {
      h: "Website, web app or store app", sub: "An invented business for each.",
      cases: [
        { title: "Website", rows: [["Example", "A wedding photographer"], ["Why", "A couple looks once, compares and calls"], ["People need to", "Tap a link"], ["You look after", "One site"]] },
        { title: "Installable web app", rows: [["Example", "A tiffin service with weekly orders"], ["Why", "The same people order again and again"], ["People need to", "Tap a link, then add it to the home screen if they like it"], ["You look after", "One site that also works like an app"]] },
        { title: "Store app", rows: [["Example", "A field service team working in basements with no signal"], ["Why", "It must work offline and send the job later"], ["People need to", "Install it and keep it updated"], ["You look after", "Android and iPhone versions, store accounts and reviews"]] },
      ],
    },
    {
      h: "What to leave out of version one", sub: "Each of these is a small project. Add it when real users ask for it.",
      table: {
        caption: "Features that can wait", head: ["Feature", "Why it can wait", "Use this for now"],
        rows: [["Chat inside the app", "It needs staff, moderation and alerts", "A WhatsApp button"], ["Many ways to log in", "Each one can break by itself", "One: a phone number or an email"], ["Loyalty points", "The rules are easy to get wrong and hard to take back", "A simple repeat-customer offer"], ["Dark mode and themes", "They double the screens to check", "One clear design"], ["An admin app", "The office has a computer", "An admin page on the web"], ["iPhone and Android together", "Twice the testing before you know the idea works", "The one most of your customers carry"]],
      },
    },
    {
      h: "Keep the accounts in your name", sub: "This matters more than any feature, whoever builds the app.",
      list: ["Open the Google Play and Apple developer accounts yourself, with your company's details. Then invite the developer.", "Keep the source code somewhere you can open without asking anyone.", "Keep the app's signing key, or let the store manage it. Without it you may not be able to update your own app.", "If an app is published under a vendor's account, ask for a transfer date in writing."],
    },
  ],
  includes: [
    ["One main task", "The one thing people open the app for, working from start to end."],
    ["Login and accounts", "One way in, and a way to delete the account."],
    ["Server and admin page", "Where the data lives and where your team manages it."],
    ["Notifications that matter", "Order ready, visit tomorrow. Nothing sent only to bring people back."],
    ["Store listing", "Screenshots, description, privacy details and the review process."],
    ["Crash reports", "So faults are found before the reviews mention them."],
  ],
  needs: ["The one task the app is for, in a sentence", "Ten people who would use it and will test it", "Developer accounts in your company's name", "Your logo, text and a privacy policy", "Someone to answer users after launch"],
  costs: {
    moves: [
      ["Android, iPhone or both", "Two platforms need more testing, even with shared code."],
      ["Working offline", "Saving work without a signal and sending it later is hard to get right."],
      ["Payments", "Selling digital items inside a store app follows the store's own payment rules and fees."],
      ["Live features", "Tracking on a map, chat and video cost more to build and more to run."],
    ],
    once: ["Planning the first version and its screens", "Building the app, the server and the admin page", "Testing on real, low-cost phones and getting store approval"],
    ongoing: [["Store accounts", "Apple charges every year, Google Play charges once"], ["Servers", "Goes up with users, photos and video"], ["Messages and codes by SMS", "Goes up with sign-ins"], ["Updates for new phone versions", "Needed every year, even if you add nothing"], ["Support", "Reviews and questions need answers"]],
    notes: [`Apple's Developer Program is [US$99 a year](https://developer.apple.com/programs/enroll/), shown in local currency when you enrol. Google Play has a [one-time US$25 registration fee](https://support.google.com/googleplay/android-developer/answer/6112435). Checked ${CHECKED}.`],
  },
  notFor: [
    ["Customers would open it once a year", "Build a website, or improve the one you have."],
    ["You want an app because a rival has one", "Look at that app's reviews and last update first. Then ask five customers if they use it."],
    ["The idea is not tested", "Run it by hand for a month with a form, a sheet and WhatsApp. If nobody comes back, you have saved the cost of the app."],
  ],
  faq: [
    ["Can one app work on Android and iPhone?", "Yes. Shared code can cover both for most business apps. It still has to be tested on both, and each store has its own review."],
    ["What is an installable web app?", "A website that can be added to the home screen and opened like an app. It needs no store and updates by itself. It can do less than a store app, mainly in the background and with phone hardware."],
    ["How long does store approval take?", "The stores decide, and they can ask for changes. Don't print a launch date until the app is approved."],
    ["Can we start with a website and move to an app later?", "Yes, and it is often the cheaper order. If the server is planned well, the app can use the same accounts and data later."],
    ["What happens if we stop updating the app?", "It may work for a while. Then a new phone version or store rule breaks something, and the store may hide or remove it. Plan for upkeep, or choose a website."],
  ],
  contact: "Tell us what people would do in the app.",
  related: [
    ["Websites", "/services/website-development/", "Often the better first step"],
    ["Custom software", "/services/custom-software/", "When the app is one part of a larger system"],
    ["Project brief builder", "/tools/project-brief/", "Put the idea on one page before you ask for prices"],
  ],
};
