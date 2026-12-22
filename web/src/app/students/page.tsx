import Link from "next/link";
import type { Metadata } from "next";
import { Greeting } from "@/components/Greeting";
import { Orb } from "@/components/Orb";
import { Pass } from "@/components/Pass";
import { ChatDemo } from "@/components/ChatDemo";
import { DotWave } from "@/components/DotWave";
import { Contact } from "@/components/Contact";
import { Icon } from "@/components/Icon";
import { Words, Statement, Marquee } from "@/components/Text";
import { courses } from "@/lib/content";
import { guides, guidePath } from "@/lib/guides";
import { Faq, type QA } from "@/components/Faq";
import { JsonLd } from "@/components/Text";
import { site, ogImage, addressLine } from "@/site";

const TITLE = "AI Courses, Mock Tests and Internships in Bengaluru";
const DESC = "AI and machine learning, full stack, data analytics and placement prep courses in HSR Layout, Bengaluru. Study materials, practice questions, timed mock tests and internships on real client projects.";
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/students/" },
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", url: "/students/", title: `${TITLE} | Anzeyl`, description: DESC, images: [ogImage] },
};

const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a.at(-1)}` : a[0] ?? "");
// Answers drawn from what the site already promises; Anzeyl to confirm before launch.
const FAQ: QA[] = [
  ["Which courses can I take?", `${list(courses.map((c) => c.title))}. Every course comes with study materials, topic-wise practice questions and a timed mock test in one portal.`],
  ["Are the practice questions and mock tests free to try?", "Yes. Practice questions show the explanation as soon as you answer. Create a free account to take a timed mock test, and your scores are saved to your dashboard so you can see your progress."],
  ["How does the internship work?", "Apply with your skills and what you want to build. We match you to a live client project or one of our own AI products, and a mentor reviews your code every week. You finish with a certificate, a portfolio of real work and a reference."],
  ["Can an internship lead to a job?", "Strong interns can be considered for roles on the team. Either way, you leave with live products to show recruiters, not just a certificate."],
  ["Where are you, and can I learn online?", `We're at ${addressLine}. Study materials, practice questions and mock tests are all online, so you can learn from anywhere.`],
];

export default function Students() {
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <h1><Words lines={["Learn to solve real problems with AI."]} /></h1>
          <p className="sub">AI, full stack and data analytics courses in Bengaluru, with study materials, practice questions and timed mock tests in one portal. Then intern on the problems real businesses bring us.</p>
          <div className="ctas"><a className="btn or" href="#contact">Apply for an internship</a><Link className="btn gh" href="/mock-tests/">Try a free mock test</Link></div>
          <ul className="trust" aria-label="What you get"><li>Practice with instant explanations</li><li>Weekly mentor code reviews</li><li>Certificate and reference</li></ul>
        </div>
        <div className="orbcol"><Greeting line="Ready to build something real?" /><Orb k={1.35} className="orb st"><Pass /></Orb></div>
      </div></div></div></section>

      <Marquee label="Tracks you can learn" items={["AI and machine learning", "Full stack web development", "Data analytics", "Aptitude and placement prep", "Python", "Prompt engineering"]} />

      <section className="sec dark" id="why" style={{ marginTop: 72, paddingBottom: 0 }}><div className="w">
        <div className="split">
          <div><Statement text="Every business has a problem. Be the one who solves it. Businesses bring us their problems. Our teams build the AI that solves them. As an intern, you build it with them." /></div>
          <ChatDemo status="Demo: built with interns" />
        </div>
        <div className="gridx">
          <div className="cell"><Icon k="flow" /><p className="pb">Real client projects</p><h3>Work on problems businesses actually have</h3></div>
          <div className="cell"><Icon k="doc" /><p className="pb">Weekly code reviews</p><h3>A mentor reads your code every week</h3></div>
          <div className="cell"><Icon k="bars" /><p className="pb">A real portfolio</p><h3>Show recruiters live products, not just certificates</h3></div>
          <div className="cell"><Icon k="chat" /><p className="pb">A path into the team</p><h3>Strong interns can be considered for roles</h3></div>
          <a className="cell cta" href="#contact" style={{ gridColumn: "1/-1", padding: 56, borderRadius: 28, marginTop: 24 }}>
            <div><p className="pb" style={{ color: "var(--ink)", opacity: 0.75 }}>Ready?</p><h3 style={{ fontSize: "clamp(26px,3vw,40px)" }}>Don&apos;t just learn AI. Solve something with it.</h3></div>
            <span className="ar" aria-hidden="true">→</span>
          </a>
        </div>
        <p className="note">Example content, to confirm with Anzeyl.</p>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="courses"><div className="w">
        <div className="shead"><div className="r"><h2>From first line of code to job-ready.</h2><p>Courses in AI, web development and data analytics, with study materials, topic-wise practice and timed mock tests in one portal.</p></div></div>
        <div className="bento">
          <div className="card lv s7"><span className="t">Courses</span><h3>Pick a track. Learn by building.</h3>
            <div className="courses">{courses.map((c) => <Link key={c.slug} href={`/courses/${c.slug}/`}>{c.title}<small>{c.weeks} weeks</small></Link>)}</div>
            <Link className="go" href="/courses/">See all courses</Link></div>
          <div className="card dk s5"><span className="t">Mock tests</span><h3>Timed. Scored. Reviewed, question by question.</h3>
            <svg className="ring" style={{ top: "auto", bottom: 40, right: 40 }} viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="none" stroke="#2d241e" strokeWidth="8" /><circle cx="48" cy="48" r="40" fill="none" stroke="#ff6a2b" strokeWidth="8" strokeLinecap="round" strokeDasharray="251" strokeDashoffset="43" transform="rotate(-90 48 48)" /></svg>
            <div className="big" style={{ marginTop: "auto" }} data-count="83">83%</div><p>Sample score on a full-length test</p>
            <Link className="go" href="/mock-tests/">Try a free test</Link></div>
        </div>
        <p className="note">Sample course names and durations.</p>
      </div></section>

      <section className="sec" id="guides" style={{ paddingTop: 0 }}><div className="w">
        <div className="shead"><div className="r"><h2>Free study guides.</h2><p>Step-by-step plans for machine learning, coding, SQL, data analytics, aptitude and placements. No sign-up needed.</p></div></div>
        <div className="grid3 gcards">
          {guides.slice(0, 3).map((g) => (
            <Link key={g.slug} href={guidePath(g)} className="ccard">
              <span className="t">{g.minutes} min read</span>
              <h3 className="gt">{g.title}</h3>
              <p>{g.description}</p>
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 32 }}><Link className="btn gh" href="/guides/">All {guides.length} study guides</Link></p>
      </div></section>

      <section className="sec dark" id="internships"><div className="w">
        <div className="shead"><div className="r"><h2>Your path into real AI work.</h2><p>Work on live client projects and our own products, with a mentor who reviews your code every week.</p></div></div>
        <div className="steps">
          {[["Apply", "Tell us your skills and what you want to build."], ["Get matched", "Join a client project or one of our AI products."], ["Build and ship", "Weekly code reviews with your mentor."], ["Graduate", "Certificate, portfolio and a reference."]].map(([h, p], i) => (
            <div className="step" key={h}><div className="n">0{i + 1}</div><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
        <div className="secta"><a className="btn or" href="#contact">Apply for an internship</a><Link className="btn gh" href="/courses/">Start with a course</Link></div>
      </div></section>

      <Faq heading="Questions students ask us." items={FAQ} note="Answers to confirm with Anzeyl." />

      <Contact variant="student" heading="Ask about a course or internship." lead="Tell us where you are and what you want to build. We reply the same working day." />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Courses at Anzeyl Solutions",
        itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/courses/${c.slug}/`, name: c.title })),
      }} />
    </>
  );
}
