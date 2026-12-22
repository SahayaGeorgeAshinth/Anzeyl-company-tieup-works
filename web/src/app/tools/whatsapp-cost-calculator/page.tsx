import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { Faq, type QA } from "@/components/Faq";
import { WaCalculator } from "@/components/WaCalculator";
import { fmtDate } from "@/components/Rich";
import { pageMeta } from "@/lib/meta";
import { waRates, ratesProblem } from "@/lib/waRates";
import "../../styles/tools.css";

const path = "/tools/whatsapp-cost-calculator/";
export const metadata = pageMeta({
  title: "WhatsApp Business API Cost Calculator India", path,
  description: "Estimate your monthly WhatsApp bill in rupees from your own message counts, with the free service messages, GST and the date rates were checked.",
});

const today = new Date().toISOString().slice(0, 10);
// Old rates would give people a wrong bill, so a production build stops until someone checks Meta's card again.
const problem = ratesProblem(waRates.checkedOn, today);
if (problem && process.env.NODE_ENV === "production") throw new Error(problem);

const inrNote = today <= "2026-12-31"
  ? "Businesses that connect to Meta directly, and providers, must move their WhatsApp accounts to rupee billing by 31 December 2026 if their billing country is India. Meta says it will stop delivering messages from accounts that have not moved from 1 January 2027."
  : "Businesses that connect to Meta directly, and providers, had to move their WhatsApp accounts to rupee billing by 31 December 2026 if their billing country is India. Meta said it would stop delivering messages from accounts that had not moved from 1 January 2027. If your messages stopped then, check the billing currency first.";

const faq: QA[] = [
  ["Are WhatsApp service messages still free?", "The first 1,000 service messages a month on each business phone number are free. Meta has charged for every one after that since 1 October 2026. Unused free messages do not carry over to the next month."],
  ["What happens if I have no payment method on file?", "Meta still delivers the first 1,000 service messages. After that it stops delivering them until the account has a payment method."],
  ["Are utility messages free inside the 24-hour window?", "Not any more. They were free inside an open customer service window until 30 September 2026. Meta has charged the normal utility rate since 1 October 2026."],
  ["Do messages after a click-to-WhatsApp ad cost anything?", "If someone taps your ad on an Android phone or iPhone and you reply within the 24-hour window, that reply is free. It also opens a free period of up to 7 days for all four message types. This calculator does not subtract those messages, so leave them out of your counts."],
  ["Do I need the paid WhatsApp platform at all?", "Maybe not. If you get a few messages a day and one person answers them, the free WhatsApp Business app is usually enough."],
];

export default function Page() {
  return (
    <>
      <PageHead title="WhatsApp Business cost calculator for India" sub="Type in your monthly message counts and see the bill in rupees, line by line. No phone number asked." crumbs={[["WhatsApp cost calculator", path]]} />
      <section className="page tl-page"><div className="w">
        <WaCalculator />
        <p className="tl-src">Rates are Meta&apos;s list prices for messages to people in India, from the <a href={waRates.source} rel="noopener">rupee rate card on Meta&apos;s pricing page</a>. The card took effect on {fmtDate(waRates.effective)}. We checked it on {fmtDate(waRates.checkedOn)}.</p>

        <div className="prose tl-notes">
          <h2>What this estimate leaves out</h2>
          <ul>
            <li><strong>Provider markups.</strong> Some providers add their own amount to each message, on top of Meta&apos;s rate. Ask for it in writing and add it to the provider fee.</li>
            <li><strong>Messages to other countries.</strong> The rate depends on where the customer&apos;s number is from. These rates are for India only.</li>
            <li><strong>GST credit.</strong> The estimate adds GST at 18%. How it is billed, and whether you can claim it back, depends on your registration. Ask your accountant.</li>
            <li><strong>AI costs.</strong> If a bot uses an AI model to write replies, that company charges separately. Meta&apos;s own Business Agent also has its own price.</li>
          </ul>
          <h2>Rupee billing</h2>
          <p>{inrNote}</p>
          <h2>What to do with the number</h2>
          <p>Marketing messages cost several times more than the others, so start there. Send fewer offers to people who are more likely to want them. If you are planning a bot, see <Link href="/services/whatsapp-chatbot/">what a WhatsApp chatbot build includes</Link>, or <Link href="/services/whatsapp-chatbot/clinics/">the version for clinics</Link>. If you are still comparing options, <Link href="/tools/project-brief/">write a one-page brief</Link> first and send it to more than one vendor.</p>
        </div>
      </div></section>
      <Faq heading="Common questions about WhatsApp charges" items={faq} data />
      <Contact heading="Want a second look at your bill?" lead="Tell us what you send and what you use today. We'll say if a ready-made tool is the cheaper choice." area="AI software" topic="WhatsApp chatbot" />
    </>
  );
}
