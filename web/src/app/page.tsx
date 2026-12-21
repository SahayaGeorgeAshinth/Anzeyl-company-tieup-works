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

export const metadata: Metadata = {
  title: { absolute: "Anzeyl Solutions: Tell us the problem. We'll build the AI." },
  description: "Anzeyl Solutions builds AI software, custom software, websites and apps for businesses in every industry. Tell us the problem and we build the AI that solves it. HSR Layout, Bengaluru.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <Greeting />
          <h1><Words lines={["Tell us the problem.", "We'll build the AI."]} /></h1>
          <p className="sub">Anzeyl designs and builds AI software for businesses of every size, in every industry. You bring the problem. We bring the AI that solves it.</p>
          <HeroAsk />
          <p className="hint">We reply the same working day with how we would solve it. Or <a href="#solve">see problems we have solved</a>.</p>
        </div>
        <Orb caption k={1.25} />
      </div></div></div></section>

      <section className="sec" id="solve" style={{ padding: "160px 0 64px" }}><div className="w">
        <div className="shead" style={{ marginBottom: 72 }}><div className="r"><h2>Your problem in. Working AI out.</h2><p>Pick any problem your team faces. Here is what we would build, and what changes.</p></div></div>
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
          </a>
        </div>
        <p className="note">Sample AI services and demo conversation.</p>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="services"><div className="w">
        <div className="shead"><div className="r"><h2>Every service starts with a problem.</h2><p>Software, websites, apps and growth. Each one built around the problem you need gone.</p></div></div>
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
          <div className="card s7"><span className="t">Products</span><h3>Problems we solved so well, we turned them into products.</h3>
            <div className="rows"><Link href="/courses/" style={{ display: "flex", justifyContent: "space-between", width: "100%", textDecoration: "none" }}>Anzeyl Learning Portal<small>Courses, practice, mock tests</small></Link><div>Product two<small>Coming from the client</small></div><div>Product three<small>Coming from the client</small></div></div>
            <a className="go" href="#contact">Learn more</a></div>
        </div>
        <p className="note">Sample services and products, to be replaced with the real list.</p>
      </div></section>

      <section className="sec how-light" id="how"><div className="w">
        <div className="shead"><div className="r"><h2>From problem to working AI.</h2><p>One team from the first call to launch, and after.</p></div></div>
        <div className="steps">
          {[["Discover", "We learn your business and find where AI pays off."], ["Build", "A working version you can try in weeks, not months."], ["Launch", "We connect it to your tools and train your team."], ["Run and improve", "We monitor it and make it better every month."]].map(([h, p], i) => (
            <div className="step" key={h}><div className="n">0{i + 1}</div><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
      </div></section>

      <section className="sec" id="students" style={{ paddingBottom: 64 }}><div className="w"><div className="band">
        <div><h2 style={{ marginTop: 20 }}>Learn to solve real problems with AI.</h2><p>Courses, practice and mock tests in one portal. Then an internship on the problems our clients bring us.</p></div>
        <div className="ctas"><Link className="btn or" href="/students/">Explore courses</Link><Link className="btn gh" href="/students/#internships" style={{ color: "#fff", boxShadow: "inset 0 0 0 1.5px #fff" }}>Apply for an internship</Link></div>
      </div></div></section>

      <Contact heading="Let's talk about your problem." lead="Describe the problem in a line. We reply the same working day with how we would solve it." />
    </>
  );
}
