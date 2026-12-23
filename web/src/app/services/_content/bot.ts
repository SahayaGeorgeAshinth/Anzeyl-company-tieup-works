// Scripts for the chatbot demo. Every reply is written here: nothing is generated and nothing is sent.
// `sys` is a line about what a real bot would do behind the scenes. `end` marks where a person takes over.
export interface Node { sys?: string; bot: string[]; end?: boolean; replies: [label: string, next: string][] }
export interface Script { name: string; nodes: Record<string, Node> }
const HOME: [string, string] = ["Ask something else", "again"];

export const scripts: Record<"shop" | "clinic", Script> = {
  shop: {
    name: "Example clothes shop",
    nodes: {
      start: { bot: ["Hello, this is the shop's automated assistant. How can I help?"], replies: [["Blue kurta in size L?", "stock"], ["Where is my order?", "order"], ["Can I get a discount?", "discount"], ["Are you a real person?", "person"]] },
      again: { bot: ["Of course. What would you like to know?"], replies: [["Blue kurta in size L?", "stock"], ["Where is my order?", "order"], ["Can I get a discount?", "discount"], ["Are you a real person?", "person"]] },
      stock: { sys: "Checked the stock sheet and delivery days", bot: ["Yes, the blue kurta is in stock in size L. It costs Rs 1,299. Delivery in Bengaluru takes 2 days. Shall I start the order?"], replies: [["Yes, order it", "pin"], ["Can I get a discount?", "discount"], ["No, thanks", "bye"]] },
      pin: { bot: ["Which PIN code should it go to?"], replies: [["560102", "pay"]] },
      pay: { sys: "Checked that the shop delivers to 560102", bot: ["We deliver there. The total is Rs 1,299 with free delivery. A payment link would come next, and the order is placed only after you pay."], replies: [HOME] },
      order: { bot: ["Please send your order number. It is in the message you got when you paid."], replies: [["Order 4821", "status"], ["I don't have it", "handover"]] },
      status: { sys: "Looked up order 4821", bot: ["Order 4821 left the shop yesterday and should reach you tomorrow."], replies: [HOME] },
      discount: { sys: "No rule for this, so the chat goes to a person", bot: ["I can't change prices, so I won't guess. I have passed this chat to the shop team with everything you asked."], end: true, replies: [HOME] },
      handover: { sys: "Chat passed to the shop team", bot: ["No problem. Someone from the shop will find it using your phone number and reply here."], end: true, replies: [HOME] },
      person: { bot: ["No, I am an automated assistant. I can check stock and orders. For anything else I can pass you to the shop team."], replies: [["Pass me to a person", "handover"], HOME] },
      bye: { bot: ["All right. You can message here any time."], replies: [HOME] },
    },
  },
  clinic: {
    name: "Example clinic",
    nodes: {
      start: { bot: ["Hello, this is the clinic's automated assistant. I can book, move or cancel a visit. In an emergency, call 112."], replies: [["Book a visit", "book"], ["Move my visit", "move"], ["What does a visit cost?", "price"], ["Can I take this medicine?", "medical"]] },
      again: { bot: ["What would you like to do?"], replies: [["Book a visit", "book"], ["Move my visit", "move"], ["What does a visit cost?", "price"], ["Can I take this medicine?", "medical"]] },
      book: { sys: "Checked free slots in the clinic calendar", bot: ["Tomorrow has two free slots with the doctor. Which one suits you?"], replies: [["10:30 am", "name"], ["5:15 pm", "name"]] },
      name: { bot: ["What name should I book it under?"], replies: [["Priya", "done"]] },
      done: { sys: "Slot saved, front desk can see it", bot: ["Booked for Priya tomorrow. You will get a reminder in the morning. Reply CHANGE to move it."], replies: [HOME] },
      move: { sys: "Found the visit by phone number", bot: ["You have a visit tomorrow at 10:30 am. Shall I move it to 5:15 pm?"], replies: [["Yes, move it", "moved"], ["No, keep it", "kept"]] },
      moved: { sys: "Old slot is free again", bot: ["Done. Your visit is now tomorrow at 5:15 pm."], replies: [HOME] },
      kept: { bot: ["All right, 10:30 am stays as it is."], replies: [HOME] },
      price: { sys: "Read from the clinic's approved price list", bot: ["A first visit is Rs 500 and a follow-up within 7 days is free. Tests are charged separately, and the front desk can tell you those prices."], replies: [["Book a visit", "book"], HOME] },
      medical: { sys: "Medical question: the bot does not answer these", bot: ["I can't answer questions about medicine. Please ask the doctor. I have asked the front desk to call you. If this is an emergency, call 112 now."], end: true, replies: [HOME] },
    },
  },
};
