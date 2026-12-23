import Link from "next/link";
import { Greeting } from "@/components/Greeting";
import { HeroAsk } from "@/components/HeroAsk";
import { Orb } from "@/components/Orb";
import { Solver } from "@/components/Solver";
import { ChatDemo } from "@/components/ChatDemo";
import { DotWave } from "@/components/DotWave";
import { Contact } from "@/components/Contact";
import { Words, Statement, Marquee } from "@/components/Text";
import { Icon } from "@/components/Icon";
import { Faq, type QA } from "@/components/Faq";
import { HowSteps } from "@/components/ServicePage";
import { fact, has } from "@/lib/facts";
import { pageMeta } from "@/lib/meta";
import { waLink } from "@/site";

export const metadata = pageMeta({
  title: "AI Software Development in Bengaluru | Anzeyl Solutions", absolute: true, path: "/",
  description: "AI chatbots, WhatsApp automation, document AI and custom software for businesses in Bengaluru and across India. Tell us the problem you need solved.",
});

// Promises appear only while content/facts.json has them, so every answer still reads well without them.
const reply = fact("replyPromise"), apps = has("buildsMobileApps");
const say = (...x: (string | false | null)[]) => x.filter(Boolean).join(" ");
const FAQ: QA[] = [
  ["What kind of AI software can Anzeyl build for my business?", "Chatbots for your website and WhatsApp, document AI that reads orders and forms, and workflow automation for reports and follow-ups. If your problem isn't on that list, describe it and we'll tell you plainly whether AI is the right fix."],
  ["How much does an AI or custom software project cost?", say("It depends on the problem, the data you already have and the tools it has to connect to.", has("writtenQuoteFirst") && "You get a written quote before any work starts.", "Each service page lists what moves the price, and what you keep paying after launch.")],
  ["How long does it take to build?", say("It depends on how many rules and tools are involved, and how fast someone on your side can test.", fact("buildSpeed"), "We start with the smallest version that is useful.")],
  [`Do you also build websites${apps ? " and mobile apps" : ""}?`, say(`Yes. Business websites and online stores${apps ? ", and Android and iOS apps" : ""}.`, has("sellsDigitalGrowth") && "You can also ask us about search and your Google Business Profile.")],
  ["Do you work with businesses outside Bengaluru?", "Yes. We're based in HSR Layout, Bengaluru. Calls, demos and handover can all happen online."],
  ["What happens to my business data?", "Settle this in writing before a build starts, with us or with anyone else: what is stored, where, who can see it and when it is deleted. The privacy policy on this site covers what you send us in an enquiry."],
];

export default function Home() {
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <h1><Words lines={["Tell us the problem.", "We'll build the AI."]} /></h1>
          <p className="sub">Anzeyl Solutions builds AI chatbots, WhatsApp automation, document AI and custom software for businesses in Bengaluru and across India.</p>
          <HeroAsk />
          <p className="hint">Free, no obligation. Or <a className="wa" href={waLink("Hi Anzeyl, I have a business problem I'd like solved.")} data-ev="click_whatsapp" rel="noopener">WhatsApp us</a>.</p>
          <ul className="trust" aria-label="Good to know">{reply && <li>Reply {reply}</li>}{has("writtenQuoteFirst") && <li>Written quote before any work</li>}<li>{has("udyamRegistered") ? "Udyam-registered, Bengaluru" : "HSR Layout, Bengaluru"}</li></ul>
        </div>
        <div className="orbcol"><Greeting line="What problem is slowing your business down?" /><Orb caption k={1.25} /></div>
      </div></div></div></section>

      <section className="sec" id="solve" style={{ paddingBottom: 40 }}><div className="w">
        <div className="shead"><div className="r"><h2>Your problem in. Working AI out.</h2><p>Pick any problem your team faces. Here is what we would build, and what changes.</p></div></div>
        <Solver />
      </div></section>

      <Marquee label="AI for businesses in every industry" items={["Retail and e-commerce", "Clinics and healthcare", "Education", "Manufacturing", "Logistics", "Real estate", "Finance", "Hospitality"]} />

      <section className="sec dark" id="ai" style={{ paddingBottom: 0 }}><div className="w">
        <div className="split">
          <div><Statement text="Every business has a problem that slows it down. We build the AI software that solves it, and we stay to keep it running." /></div>
          <ChatDemo />
        </div>
        <div className="gridx">
          <div className="cell"><Icon k="chat" /><p className="pb"><s>Problem:</s> Customers ask the same questions all day</p><h3>AI chatbots on your <Link href="/services/ai-chatbot/">website</Link> and <Link href="/services/whatsapp-chatbot/">WhatsApp</Link></h3></div>
          <div className="cell"><Icon k="doc" /><p className="pb"><s>Problem:</s> Orders and forms typed in by hand</p><h3><Link href="/services/document-ai/">Document AI that reads and files them</Link></h3></div>
          <div className="cell"><Icon k="bars" /><p className="pb"><s>Problem:</s> Never sure what will sell next month</p><h3><Link href="/services/#also">Predictive analytics on your own data</Link></h3></div>
          <div className="cell"><Icon k="flow" /><p className="pb"><s>Problem:</s> Reports and follow-ups eat your week</p><h3><Link href="/services/workflow-automation/">Workflow automation for the repeat work</Link></h3></div>
          <a className="cell cta" href="#contact" style={{ gridColumn: "1/-1", padding: 56, borderRadius: 28, marginTop: 24 }}>
            <div><p className="pb" style={{ color: "var(--ink)", opacity: 0.75 }}>Not on the list?</p><h3 style={{ fontSize: "clamp(26px,3vw,40px)" }}>Tell us the problem. We&apos;ll build the AI for it.</h3></div>
            <span className="ar" aria-hidden="true">→</span>
          </a>
        </div>
        <p className="note">The conversation is a scripted example.</p>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="services"><div className="w">
        <div className="shead"><div className="r"><h2>Every service starts with a problem.</h2><p>{apps ? "Custom software, websites and mobile apps" : "Custom software and websites"}, each one built around the problem you need gone.</p></div></div>
        <div className="bento">
          <div className="card s7"><span className="t">Custom software</span><h3>Off-the-shelf tools don&apos;t fit? We build the one that does.</h3>
            <div className="rows"><div>Order management<small>Web app</small></div><div>Staff and payroll portal<small>Internal tool</small></div><div>Distributor dashboard<small>Web app</small></div><div>Booking system<small>Web and mobile</small></div></div>
            <Link className="go" href="/services/custom-software/">See custom software</Link></div>
          {has("sellsDigitalGrowth") && <div className="card dk s5"><span className="t">Digital growth</span><h3>Too few enquiries?</h3><p>We look at your search listings, Google Business Profile and enquiry forms, and fix what turns people away. Nobody can promise a position on Google, and we don&apos;t.</p>
            <Link className="go" href="/services/#also">Ask about digital growth</Link></div>}
          <div className="card lv s5"><span className="t">{apps ? "Websites and apps" : "Websites"}</span><h3>Hard to find online?</h3><p>Pages built around one job: a call, a booking or a sale.</p>
            <div className="pills"><span>Business websites</span><span>E-commerce</span>{apps && <><span>Android apps</span><span>iOS apps</span></>}</div>
            <div className="mini" aria-hidden="true"><div className="bar"><i /><i /><i /></div><div className="bd"><b /><b /><b /></div></div>
            <Link className="go" href="/services/website-development/">See websites</Link></div>
          <div className="card s7"><span className="t">Our product</span><h3>A portal we built and run ourselves.</h3>
            <p><b style={{ color: "var(--ink)" }}>Anzeyl Learning Portal.</b> We built this portal for our own students, and you can open it and test it:</p>
            <ul className="feat"><li>Courses and study materials students can read on any phone</li><li>Practice questions with the reason for every answer</li><li>Timed mock tests, scored on the server and saved to each student&apos;s dashboard</li></ul>
            <Link className="go" href="/work/learning-portal/">See how we built it</Link></div>
        </div>
        <p className="note">The custom software list shows the kind of system we can build. These are not client projects.</p>
      </div></section>

      <section className="sec how-light" id="how"><div className="w">
        <div className="shead"><div className="r"><h2>From problem to working AI.</h2><p>What happens after you get in touch.</p></div></div>
        <HowSteps />
        <div className="secta"><a className="btn or" href="#contact">Start with step 01</a><a className="btn gh" href={waLink("Hi Anzeyl, I'd like to discuss a project.")} data-ev="click_whatsapp" rel="noopener">Chat on WhatsApp</a></div>
      </div></section>

      <section className="sec" id="students" style={{ paddingBottom: 64 }}><div className="w"><div className="band">
        <div><h2>Learn to solve real problems with AI.</h2><p>Courses, practice and mock tests in one portal. Then a chance to apply for an internship.</p></div>
        <div className="ctas"><Link className="btn or" href="/students/">Explore courses</Link><Link className="btn gh" href="/internships/" style={{ color: "#fff", boxShadow: "inset 0 0 0 1.5px #fff" }}>Apply for an internship</Link></div>
      </div></div></section>

      <Faq heading="Questions businesses ask us." sub="Straight answers before you get in touch." items={FAQ} />

      <Contact heading="Let's talk about your problem." lead={`Describe the problem in a line.${reply ? ` We reply ${reply} with how we would solve it.` : ""}`} />
    </>
  );
}
