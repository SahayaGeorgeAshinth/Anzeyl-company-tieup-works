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

export const metadata: Metadata = {
  title: "Students: courses, mock tests and AI internships in Bengaluru",
  description: "Learn AI, full stack development, data analytics and placement prep with study materials, practice questions and timed mock tests. Then intern on real client projects at Anzeyl Solutions, HSR Layout, Bengaluru.",
  alternates: { canonical: "/students/" },
};

export default function Students() {
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <Greeting />
          <h1><Words lines={["Learn to solve real problems with AI."]} /></h1>
          <p className="sub">Study, practise and take mock tests in one place. Then intern on the problems real businesses bring us.</p>
          <div className="ctas"><a className="btn pri" href="#internships">Apply for an internship</a><Link className="btn gh" href="/courses/">Explore courses</Link></div>
        </div>
        <Orb k={2.2} className="orb st"><Pass /></Orb>
      </div></div></div></section>

      <Marquee label="Tracks you can learn" items={["AI and machine learning", "Full stack web development", "Data analytics", "Aptitude and placement prep", "Python", "Prompt engineering"]} />

      <section className="sec dark" id="why" style={{ marginTop: 72, paddingBottom: 0 }}><div className="w">
        <div className="split">
          <div><Statement text="Every business has a problem. Be the one who solves it. Businesses bring us their problems. Our teams build the AI that solves them. As an intern, you build it with them." /></div>
          <ChatDemo status="Built with interns, sample" />
        </div>
        <div className="gridx">
          <div className="cell"><Icon k="flow" /><p className="pb">Real client projects</p><h3>Work on problems businesses actually have</h3></div>
          <div className="cell"><Icon k="doc" /><p className="pb">Weekly code reviews</p><h3>A mentor reads your code every week</h3></div>
          <div className="cell"><Icon k="bars" /><p className="pb">A real portfolio</p><h3>Show recruiters live products, not just certificates</h3></div>
          <div className="cell"><Icon k="chat" /><p className="pb">A path into the team</p><h3>Strong interns can be considered for roles</h3></div>
          <a className="cell cta" href="#internships" style={{ gridColumn: "1/-1", padding: 56, borderRadius: 28, marginTop: 24 }}>
            <div><p className="pb" style={{ color: "var(--ink)", opacity: 0.75 }}>Ready?</p><h3 style={{ fontSize: "clamp(26px,3vw,40px)" }}>Don&apos;t just learn AI. Solve something with it.</h3></div>
          </a>
        </div>
        <p className="note">Sample content, to confirm with Anzeyl.</p>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="courses"><div className="w">
        <div className="shead"><div className="r"><h2>From first line of code to job-ready.</h2><p>Study materials, topic-wise practice and timed mock tests in one portal.</p></div></div>
        <div className="bento">
          <div className="card lv s7"><span className="t">Courses</span><h3>Pick a track. Learn by building.</h3>
            <div className="courses">{courses.map((c) => <Link key={c.slug} href={`/courses/${c.slug}/`}>{c.title}<small>{c.weeks} weeks</small></Link>)}</div>
            <Link className="go" href="/courses/">See all courses</Link></div>
          <div className="card dk s5"><span className="t">Mock tests</span><h3>Timed. Scored. Reviewed, question by question.</h3>
            <svg className="ring" style={{ top: "auto", bottom: 40, right: 40 }} viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="none" stroke="#26262f" strokeWidth="8" /><circle cx="48" cy="48" r="40" fill="none" stroke="#ff6a2b" strokeWidth="8" strokeLinecap="round" strokeDasharray="251" strokeDashoffset="43" transform="rotate(-90 48 48)" /></svg>
            <div className="big" style={{ marginTop: "auto" }} data-count="83">83%</div><p>Sample score on a full-length test</p>
            <Link className="go" href="/mock-tests/">Try a free test</Link></div>
        </div>
        <p className="note">Sample course names and durations.</p>
      </div></section>

      <section className="sec dark" id="internships"><div className="w">
        <div className="shead"><div className="r"><h2>Your path into real AI work.</h2><p>Work on live client projects and our own products, with a mentor who reviews your code every week.</p></div></div>
        <div className="steps">
          {[["Apply", "Tell us your skills and what you want to build."], ["Get matched", "Join a client project or one of our AI products."], ["Build and ship", "Weekly code reviews with your mentor."], ["Graduate", "Certificate, portfolio and a reference."]].map(([h, p], i) => (
            <div className="step" key={h}><div className="n">0{i + 1}</div><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
        <div className="ctas" style={{ marginTop: 96 }}><a className="btn or" href="#contact">Apply now</a><Link className="btn gh" href="/courses/">Start with a course</Link></div>
      </div></section>

      <Contact variant="student" heading="Let's talk." lead="Ask about a course or an internship. We reply the same working day." />
    </>
  );
}
