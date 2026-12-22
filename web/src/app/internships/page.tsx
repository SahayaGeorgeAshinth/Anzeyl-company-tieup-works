import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { Faq, type QA } from "@/components/Faq";
import { fmtDate } from "@/components/Rich";
import { list } from "@/components/studentText";
import { fact, has } from "@/lib/facts";
import { getGuide, guidePath } from "@/lib/guides";
import { openRoles, roles } from "@/lib/internships";
import { pageMeta } from "@/lib/meta";
import { site, addressLine, phoneDisplay, phoneIsPlaceholder } from "@/site";
import { checkRole, internshipRows } from "./data";
import { FactsTable } from "./FactsTable";

roles.forEach(checkRole);
// The description promises the fee and stipend only once the page really states them.
const missing = [fact("internshipFee") === null && "the fee to join", fact("internshipStipend") === null && "the stipend"].filter(Boolean).join(" or ");
const terms = !missing;
export const metadata = pageMeta({
  title: "Internships in Bengaluru for Students",
  description: terms
    ? "Internships at Anzeyl Solutions in HSR Layout: open roles, fee or stipend, hours, selection steps and certificate, all stated before you apply."
    : "Internships at Anzeyl Solutions in HSR Layout, Bengaluru: open roles, how to apply, tasks to practise on and how to check any company before you join.",
  path: "/internships/",
});

const TASKS: [string, string][] = [
  ["AI and data", "Take any public dataset with at least 500 rows. Clean it, answer one question with it, and write five lines on what the answer does not tell you."],
  ["Web development", "Build a booking form for a small shop. Check every field on the server as well as in the browser, and show a clear message when something is wrong."],
  ["Data analytics", "Take one month of made-up shop sales. Build a one-page view that shows which products fell, by how much, and what you would check next."],
];
const FAQ: QA[] = [
  ["Do I need an account to apply?", "No. Fill in the form on this page, call or send a WhatsApp message. An account only saves your practice and mock test scores."],
  ["What should I write when I apply?", "Your year and course, the track you want, one project you have finished with a link to it, and when you can start. Four short lines are enough."],
  ["I am in first year. Can I apply?", "Ask us in the form. Write your year and any letter your college needs, and get the answer in writing before you agree to anything. The free lessons and practice questions are open to every year."],
  ["Does an internship here promise me a job?", "No. We do not promise selection, a job or a salary. A good readiness or mock test score does not guarantee selection either. Those tools are for your own preparation."],
  ["What can I use if I am not selected?", "The study guides, lessons, practice questions, mock tests and the 4-week plan on this site are free, whether you are selected or not."],
  ["How do I check that an internship offer is real?", "Look up the company's registration, address and phone number yourself, and speak to someone who works there. Ask for every fee, the stipend and your tasks in writing before you agree. Be careful with anyone who asks for money quickly."],
];

export default function Internships() {
  const rows = internshipRows();
  const founders = fact<string[]>("founders") ?? [];
  const udyam = fact("udyamNumber");
  const reply = fact("replyPromise");
  const guide = getGuide("how-to-get-an-internship");
  return (
    <>
      <PageHead title="Internships at Anzeyl Solutions, Bengaluru" sub="What an internship here involves, which roles are open, and how to check us before you apply." crumbs={[["Internships", "/internships/"]]} />
      <section className="page"><div className="w two-col">
        <div className="stackx">
          {rows.length > 0 && <section aria-labelledby="in-facts"><h2 className="sechead" id="in-facts">The facts first</h2><FactsTable rows={rows} label="Internship facts" />{missing && <p className="mut factnote" data-placeholder>This page does not state {missing} yet. Ask us in writing before you agree to anything.</p>}</section>}

          <section aria-labelledby="in-roles"><h2 className="sechead" id="in-roles">Open roles</h2>
            {openRoles.length > 0
              ? <ul className="list">{openRoles.map((r) => <li key={r.slug}><Link href={`/internships/${r.slug}/`}>{r.title}<small>Apply by {fmtDate(r.validThrough)}</small></Link></li>)}</ul>
              : <div className="prose"><p>No roles are open right now. <a href="#contact">Leave your details</a> and we will tell you when one opens. Tick the box under the form so we may message you about it later.</p></div>}
          </section>

          <section aria-labelledby="in-how"><h2 className="sechead" id="in-how">How to apply</h2>
            <div className="prose"><ol className="steps-l">
              <li>Take the <Link href="/tools/internship-readiness/">readiness check</Link> to see what to work on. It is for you, and we do not see the result.</li>
              <li>Send the form below with your year, your track and a link to one project.</li>
              <li>{reply ? `We reply ${reply}.` : "We reply to you."} Ask us anything on this page that is not clear, and get the answer in writing.</li>
            </ol></div>
          </section>

          <section aria-labelledby="in-task"><h2 className="sechead" id="in-task">Try a practice task first</h2>
            <div className="prose"><p>These are for practice. Each one takes a weekend or less and gives you something to show, here or anywhere else you apply.</p></div>
            <ul className="areas" style={{ marginTop: 24 }}>{TASKS.map(([h, p]) => <li key={h}><b>{h}</b><p>{p}</p></li>)}</ul>
          </section>

          <section aria-labelledby="in-check"><h2 className="sechead" id="in-check">Check us first</h2>
            <div className="prose">
              <p>Do this for every company, including ours.</p>
              <ul>
                {udyam
                  ? <li>Registration: our Udyam number is {udyam}. Look it up on the <a href="https://udyamregistration.gov.in/" rel="noopener">government Udyam site</a>.</li>
                  : has("udyamRegistered") && <li>Registration: we are registered under Udyam. Ask us for the number and look it up on the <a href="https://udyamregistration.gov.in/" rel="noopener">government Udyam site</a>.</li>}
                <li>Address: {addressLine}.</li>
                {!phoneIsPlaceholder && <li>Phone: <a href={`tel:${site.phone}`} data-ev="click_call">{phoneDisplay}</a>. Call it and ask about the role.</li>}
                {founders.length > 0 && <li>People: {site.name} is run by {list(founders)}.</li>}
              </ul>
              <p>If you have paid someone and think it was a fraud, call the national cybercrime helpline on <a href="tel:1930">1930</a> or report it at <a href="https://cybercrime.gov.in/" rel="noopener">cybercrime.gov.in</a>. Do it as soon as you can.</p>
            </div>
          </section>

          <section aria-labelledby="in-vtu"><h2 className="sechead" id="in-vtu">VTU students</h2>
            <div className="prose"><p>VTU students need the internship approved through the VTU portal. {has("vtuApproved") ? "Anzeyl Solutions is approved on that portal. " : ""}Speak to your college internship coordinator before you accept a place anywhere.</p></div>
          </section>
        </div>
        <aside className="side" aria-label="Get ready">
          <h2>Get ready to apply</h2>
          <p className="mut">See your strong areas, what to work on and a free 4-week plan. No sign-up.</p>
          <Link className="btn pri" href="/tools/internship-readiness/">Check if you&apos;re ready</Link>
          <a className="btn gh" href="#contact">Go to the form</a>
          {guide && <Link className="mut tapl" href={guidePath(guide)}>Read: {guide.title}</Link>}
        </aside>
      </div></section>
      <Faq heading="Questions about internships." items={FAQ} />
      <Contact variant="student" area="An internship" topic="Internship" heading={openRoles.length > 0 ? "Apply for an internship." : "Ask about an internship."} lead={`Tell us your year, your track and one thing you have built.${reply ? ` We reply ${reply}.` : ""}`} />
    </>
  );
}
