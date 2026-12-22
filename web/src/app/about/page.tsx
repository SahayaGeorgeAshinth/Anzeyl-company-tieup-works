import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { JsonLd } from "@/components/Text";
import { fact, has } from "@/lib/facts";
import { hoursLine } from "@/lib/leadContext";
import { pageMeta } from "@/lib/meta";
import { addressLine, phoneDisplay, phoneIsPlaceholder, site } from "@/site";

export const metadata = pageMeta({
  title: "About Anzeyl Solutions, Bengaluru", path: "/about/",
  description: "Who runs Anzeyl Solutions, where to find us in HSR Layout, what we build and teach, and what you can check about a new company before you hire us.",
});

export default function About() {
  const founders = fact<string[]>("founders") ?? [], bios = fact<Record<string, string>>("founderBios"), number = fact("udyamNumber");
  const hours = hoursLine(fact<unknown>("workingHours")), reply = fact("replyPromise"), profiles = fact<string[]>("profileLinks") ?? [];
  const lower = [
    has("writtenQuoteFirst") && "You get a written quote before any work starts.",
    fact("paymentMilestones"), fact("codeOwnership"), fact("supportPeriod"),
    "Every service page says when you should not hire us, and what to use instead.",
  ].filter((x): x is string => typeof x === "string");
  return (
    <>
      <PageHead title="A small software and training company in HSR Layout" sub="We build AI software, custom software, websites and apps for businesses, and we teach students to do the same work." crumbs={[["About", "/about/"]]} />
      <section className="page svc"><div className="w stackx">
        {founders.length > 0 && (
          <section aria-labelledby="people"><h2 className="sechead" id="people">Who runs it</h2>
            <ul className="people">{founders.map((n) => <li key={n}><b>{n}</b><span>{bios?.[n] ?? "Founder"}</span></li>)}</ul>
          </section>
        )}
        <section aria-labelledby="do"><h2 className="sechead" id="do">What we do</h2>
          <dl className="pairs">
            <div><dt>For businesses</dt><dd>Chatbots, document AI, workflow automation, custom software{has("buildsMobileApps") ? ", websites and mobile apps" : " and websites"}. <Link href="/services/">See all services</Link>.</dd></div>
            <div><dt>For students</dt><dd>Courses, practice questions, mock tests and internships. <Link href="/students/">See the student pages</Link>.</dd></div>
            <div><dt>Our own product</dt><dd>A learning portal that we built and run. <Link href="/work/learning-portal/">Read how we built it</Link>.</dd></div>
          </dl>
        </section>
        <section className="prose" aria-labelledby="new"><h2 id="new" style={{ marginTop: 0 }}>We are new</h2>
          <p>We don&apos;t have client case studies, reviews or awards to show you yet, and we won&apos;t pretend we do. This is what lowers your risk with us:</p>
          <ul>{lower.map((x) => <li key={x}>{x}</li>)}</ul>
          <p>Start small if you are unsure. One narrow job that works tells you more than any sales page.</p>
        </section>
        <section aria-labelledby="check"><h2 className="sechead" id="check">What you can check</h2>
          <dl className="pairs">
            {has("udyamRegistered") && <div><dt>Registration</dt><dd>We are registered under Udyam, the government&apos;s register of small businesses.{number ? ` Our number is ${number}.` : " Ask us for the number and look it up before you pay us."}</dd></div>}
            <div><dt>Address</dt><dd>{addressLine}. {has("officeVisits") ? "You can visit us here. Call first so someone is in." : "Call us before you travel."}{hours ? ` Hours: ${hours}.` : ""}</dd></div>
            {!phoneIsPlaceholder && <div><dt>Phone</dt><dd><a href={`tel:${site.phone}`} data-ev="click_call">{phoneDisplay}</a>. Call and ask who you are speaking to.</dd></div>}
            <div><dt>Our work</dt><dd>Open the <Link href="/work/learning-portal/">learning portal</Link> and use it as a student would.</dd></div>
            {profiles.length > 0 && <div><dt>Profiles</dt><dd>{profiles.map((u, i) => <span key={u}>{i > 0 && ", "}<a href={u} rel="noopener">{new URL(u).hostname.replace(/^www\./, "")}</a></span>)}</dd></div>}
          </dl>
        </section>
        <section className="prose" aria-labelledby="first"><h2 id="first" style={{ marginTop: 0 }}>What to bring to a first call</h2>
          <p>Tell us how the work is done today, how often it happens and what goes wrong. A photo of the form or a copy of the sheet helps. If a ready-made tool would do the job, we would rather say so in that call than after you have paid.</p>
          <p>If something we do is not right, write to <a href={`mailto:${site.email}`}>{site.email}</a> and say what happened and what you want us to do.</p>
        </section>
      </div></section>
      <Contact heading="Ask us anything." lead={`Tell us the problem, or ask who would do the work.${reply ? ` We reply ${reply}.` : ""}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", name: "About Anzeyl Solutions", url: `${site.url}/about/`, about: { "@id": `${site.url}/#org` } }} />
    </>
  );
}
