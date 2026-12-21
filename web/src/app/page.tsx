import Link from "next/link";
import type { Metadata } from "next";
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
import { site, waLink, ogImage } from "@/site";

const TITLE = "AI Software Development Company in Bengaluru | Anzeyl Solutions";
const DESC = "Anzeyl Solutions builds AI chatbots, WhatsApp automation, document AI and custom software for businesses in Bengaluru and across India. Describe your problem and get a plan the same working day.";
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", url: "/", title: TITLE, description: DESC, images: [ogImage] },
};

// Answers drawn from what the site already promises; Anzeyl to confirm before launch.
const FAQ: QA[] = [
  ["What kind of AI software can Anzeyl build for my business?", "AI chatbots and agents for your website and WhatsApp, document AI that reads invoices and forms, demand forecasting on your own sales data, AI resume screening and workflow automation for reports and follow-ups. If your problem isn't on that list, describe it and we'll tell you plainly whether AI is the right fix."],
  ["How much does an AI or custom software project cost?", "It depends on the problem, the data you already have and the tools it has to connect to. Describe the problem and we reply the same working day with how we would solve it. You get a written quote before any work starts."],
  ["How long does it take to build?", "You get a working version to try in weeks, not months. We then connect it to your tools, train your team, and keep monitoring and improving it every month."],
  ["Do you also build websites and mobile apps?", "Yes. Business websites, e-commerce stores, and Android and iOS apps, plus SEO, Google Business Profile and lead generation work that brings you enquiries."],
  ["Do you work with businesses outside Bengaluru?", "Yes. We're based in HSR Layout, Bengaluru, and work with businesses of every size across India. Calls, demos and handover can all happen online."],
  ["What happens to my business data?", "Your data is used only to build and run your solution, and personal data is handled in line with India's Digital Personal Data Protection Act, 2023."],
];

export default function Home() {
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <Greeting />
          <h1><Words lines={["Tell us the problem.", "We'll build the AI."]} /></h1>
          <p className="sub">Anzeyl Solutions is an AI software company in Bengaluru. We build AI chatbots, WhatsApp automation, document AI and custom software for businesses of every size. You bring the problem. We build the AI that solves it.</p>
          <HeroAsk />
          <p className="hint">Free, with no obligation. Prefer WhatsApp? <a className="wa" href={waLink("Hi Anzeyl, I have a business problem I'd like solved.")} data-ev="click_whatsapp" rel="noopener">Message us</a> or <a href="#solve">see example problems</a>.</p>
          <ul className="trust" aria-label="Why businesses choose Anzeyl"><li>Reply the same working day</li><li>One team from idea to launch</li><li>Udyam-registered, Bengaluru</li></ul>
        </div>
        <Orb caption k={1.25} />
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
          <div className="cell"><Icon k="chat" /><p className="pb"><s>Problem:</s> Customers ask the same questions all day</p><h3>AI chatbots and agents on your website and WhatsApp</h3></div>
          <div className="cell"><Icon k="doc" /><p className="pb"><s>Problem:</s> Invoices and forms typed in by hand</p><h3>Document AI that reads and files them</h3></div>
          <div className="cell"><Icon k="bars" /><p className="pb"><s>Problem:</s> Never sure what will sell next month</p><h3>Predictive analytics on your own data</h3></div>
          <div className="cell"><Icon k="flow" /><p className="pb"><s>Problem:</s> Reports and follow-ups eat your week</p><h3>Workflow automation that runs itself</h3></div>
          <a className="cell cta" href="#contact" style={{ gridColumn: "1/-1", padding: 56, borderRadius: 28, marginTop: 24 }}>
            <div><p className="pb" style={{ color: "var(--ink)", opacity: 0.75 }}>Not on the list?</p><h3 style={{ fontSize: "clamp(26px,3vw,40px)" }}>Tell us the problem. We&apos;ll build the AI for it.</h3></div>
            <span className="ar" aria-hidden="true">→</span>
          </a>
        </div>
        <p className="note">Example AI services and a demo conversation.</p>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="services"><div className="w">
        <div className="shead"><div className="r"><h2>Every service starts with a problem.</h2><p>Custom software, websites, mobile apps and digital marketing for growing businesses, each one built around the problem you need gone.</p></div></div>
        <div className="bento">
          <div className="card s7"><span className="t">Custom software</span><h3>Off-the-shelf tools don&apos;t fit? We build the one that does.</h3>
            <div className="rows"><div>Order management<small>Web app</small></div><div>Staff and payroll portal<small>Internal tool</small></div><div>Distributor dashboard<small>Web app</small></div><div>Booking system<small>Web and mobile</small></div></div>
            <a className="go" href="#contact">Get a quote</a></div>
          <div className="card dk s5"><span className="t">Digital growth</span><h3>Too few enquiries?</h3><p>SEO, Google Business Profile and lead generation that bring customers to you.</p>
            <div className="meter rv" aria-hidden="true">{[22, 30, 38, 52, 64, 92].map((h, i) => <i key={i} className={i === 5 ? "hi" : undefined} style={{ ["--h" as string]: `${h}%` }} />)}</div>
            <a className="go" href="#contact">Grow with us</a></div>
          <div className="card lv s5"><span className="t">Websites and apps</span><h3>Hard to find online?</h3><p>Sites and apps that bring customers in.</p>
            <div className="pills"><span>Business websites</span><span>E-commerce</span><span>Android apps</span><span>iOS apps</span></div>
            <div className="mini" aria-hidden="true"><div className="bar"><i /><i /><i /></div><div className="bd"><b /><b /><b /></div></div>
            <a className="go" href="#contact">Get a quote</a></div>
          <div className="card s7"><span className="t">Our product</span><h3>A problem we solved so well, we turned it into a product.</h3>
            <p><b style={{ color: "var(--ink)" }}>Anzeyl Learning Portal.</b> Training institutes kept juggling notes, question banks and test papers by hand. So we built one portal for all of it:</p>
            <ul className="feat"><li>Courses and study materials students can read on any phone</li><li>Practice questions with instant explanations</li><li>Timed mock tests, scored on the server and saved to each student&apos;s dashboard</li></ul>
            <Link className="go" href="/courses/">See the portal live</Link></div>
        </div>
        <p className="note">Example projects, to confirm with Anzeyl.</p>
      </div></section>

      <section className="sec how-light" id="how"><div className="w">
        <div className="shead"><div className="r"><h2>From problem to working AI.</h2><p>One team from the first call to launch, and after.</p></div></div>
        <div className="steps">
          {[["Discover", "We learn your business and find where AI pays off."], ["Build", "A working version you can try in weeks, not months."], ["Launch", "We connect it to your tools and train your team."], ["Run and improve", "We monitor it and make it better every month."]].map(([h, p], i) => (
            <div className="step" key={h}><div className="n">0{i + 1}</div><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
        <div className="secta"><a className="btn or" href="#contact">Start with step 01</a><a className="btn gh" href={waLink("Hi Anzeyl, I'd like to discuss a project.")} data-ev="click_whatsapp" rel="noopener">Chat on WhatsApp</a></div>
      </div></section>

      <section className="sec" id="students" style={{ paddingBottom: 64 }}><div className="w"><div className="band">
        <div><h2>Learn to solve real problems with AI.</h2><p>Courses, practice and mock tests in one portal. Then an internship on the problems our clients bring us.</p></div>
        <div className="ctas"><Link className="btn or" href="/students/">Explore courses</Link><Link className="btn gh" href="/students/#internships" style={{ color: "#fff", boxShadow: "inset 0 0 0 1.5px #fff" }}>Apply for an internship</Link></div>
      </div></div></section>

      <Faq heading="Questions businesses ask us." sub="Straight answers before you get in touch." items={FAQ} note="Answers to confirm with Anzeyl." />

      <Contact heading="Let's talk about your problem." lead="Describe the problem in a line. We reply the same working day with how we would solve it." />
    </>
  );
}
