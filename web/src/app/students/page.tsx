import Link from "next/link";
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
import { fact, has } from "@/lib/facts";
import { pageMeta } from "@/lib/meta";
import { list, plural } from "@/components/studentText";
import { site, addressLine } from "@/site";

export const metadata = pageMeta({
  title: "AI Courses and Mock Tests in Bengaluru",
  description: "AI, full stack, data analytics and placement prep in HSR Layout, Bengaluru, with study guides, practice questions and timed mock tests online.",
  path: "/students/",
});

// Only answers the site itself proves. Internship terms live on /internships/, where each one comes from facts.json.
const FAQ: QA[] = [
  ["Which courses can I ask about?", `${list(courses.map((c) => c.title))}. Each one has free lessons, practice questions and a timed mock test on this site, so you can try the subject first.`],
  ["Are the practice questions and mock tests free?", "Yes, and you do not need an account. You see the reason for every answer. Create a free account only if you want to save your scores and see your progress."],
  ["Do you offer internships?", "See the internships page for open roles, what we can tell you up front and how to check us before you apply."],
  ["Do I need to know coding before I start?", "Not for the first lessons. Start with the free lesson in your track, then try its practice set. If most of it makes sense, you are at the right level."],
  ["Where are you, and can I learn online?", `We're at ${addressLine}. The lessons, practice questions and mock tests are all online, so you can use them from anywhere.`],
];

export default function Students() {
  const reply = fact("replyPromise");
  return (
    <>
      <section className="hero" id="top"><div className="w"><div className="stage"><div className="hgrid">
        <div>
          <h1><Words lines={["Learn to solve real problems with AI."]} /></h1>
          <p className="sub">AI, full stack, data analytics and placement prep courses in Bengaluru, with lessons, practice questions and timed mock tests in one portal.</p>
          <div className="ctas"><Link className="btn or" href="/mock-tests/">Try a free mock test</Link><Link className="btn gh" href="/internships/">See internships</Link></div>
          <ul className="trust" aria-label="What you get"><li>No account needed to practise</li><li>The reason for every answer</li><li>Free study guides</li></ul>
        </div>
        <div className="orbcol"><Greeting line="Ready to build something real?" /><Orb k={1.35} className="orb st"><Pass /></Orb></div>
      </div></div></div></section>

      <Marquee label="Courses and free lessons" items={courses.flatMap((c) => [c.title, ...c.lessons.slice(0, 1).map((l) => l.title)])} />

      <section className="sec dark" id="why" style={{ marginTop: 72, paddingBottom: 0 }}><div className="w">
        <h2 className="vh">How you learn here</h2>
        <div className="split">
          <div><Statement text="Every business has a problem. Be the one who solves it. Learn the idea, practise until it sticks, then build something small that works." /></div>
          <ChatDemo status="Demo conversation" />
        </div>
        <div className="gridx">
          <div className="cell"><Icon k="doc" /><p className="pb">Learn</p><h3>Read free lessons and guides on your phone</h3></div>
          <div className="cell"><Icon k="chat" /><p className="pb">Practise</p><h3>See the reason behind every answer</h3></div>
          <div className="cell"><Icon k="bars" /><p className="pb">Test yourself</p><h3>Take a timed test, marked question by question</h3></div>
          <div className="cell"><Icon k="flow" /><p className="pb">Build</p><h3>Finish one project you can show and explain</h3></div>
          <Link className="cell cta" href="/tools/internship-readiness/" style={{ gridColumn: "1/-1", padding: 56, borderRadius: 28, marginTop: 24 }}>
            <div><p className="pb" style={{ color: "var(--ink)", opacity: 0.75 }}>Check if you are ready</p><h3 style={{ fontSize: "clamp(26px,3vw,40px)" }}>Don&apos;t just learn AI. Solve something with it.</h3></div>
            <span className="ar" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <DotWave />
      </section>

      <section className="sec" id="courses"><div className="w">
        <div className="shead"><div className="r"><h2>From your first line of code to your first project.</h2><p>Start with the free lessons, practise by topic, then take the timed test. Ask us about joining when you know the track suits you.</p></div></div>
        <div className="bento">
          <div className="card lv s7"><span className="t">Courses</span><h3>Pick a track. Learn by building.</h3>
            <div className="courses">{courses.map((c) => <Link key={c.slug} href={`/courses/${c.slug}/`}>{c.title}<small>{has("courseDurations") ? plural(c.weeks, "week") : c.level}</small></Link>)}</div>
            <Link className="go" href="/courses/">See all courses</Link></div>
          <div className="card dk s5"><span className="t">Mock tests</span><h3>Timed. Scored. Reviewed, question by question.</h3>
            <svg className="ring" style={{ top: "auto", bottom: 40, right: 40 }} viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="none" stroke="#3d1d31" strokeWidth="8" /><circle cx="48" cy="48" r="40" fill="none" stroke="var(--or)" strokeWidth="8" strokeLinecap="round" strokeDasharray="251" strokeDashoffset="43" transform="rotate(-90 48 48)" /></svg>
            <div className="big" style={{ marginTop: "auto" }} data-count="83">83%</div><p>Example score on a practice test</p>
            <Link className="go" href="/mock-tests/">Try a free test</Link></div>
        </div>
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
        <p style={{ marginTop: 32 }}><Link className="btn gh" href="/guides/">See all study guides</Link></p>
      </div></section>

      <section className="sec dark" id="internships"><div className="w">
        <div className="shead" style={{ marginBottom: 0 }}><div className="r"><h2>Looking for an internship?</h2><p>Open roles, what we can tell you up front and how to check us first are all on one page. If you are not sure you are ready, take the short check and get a free 4-week plan.</p></div></div>
        <div className="secta"><Link className="btn or" href="/internships/">See internships</Link><Link className="btn gh" href="/tools/internship-readiness/">Check if you&apos;re ready</Link></div>
      </div></section>

      <Faq heading="Questions students ask us." items={FAQ} />

      <Contact variant="student" heading="Ask about a course or internship." lead={`Tell us your year and what you want to learn.${reply ? ` We reply ${reply}.` : ""}`} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Courses at Anzeyl Solutions",
        itemListElement: courses.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/courses/${c.slug}/`, name: c.title })),
      }} />
    </>
  );
}
