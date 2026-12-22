import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/Text";
import { LeadForm } from "@/components/LeadForm";
import { DESC_MAX, TITLE_MAX, fit, plural } from "@/components/studentText";
import { courses, getCourse, lessonMinutes } from "@/lib/content";
import { fact, has } from "@/lib/facts";
import { guidesFor, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";
import { site } from "@/site";
import { courseFee, forCourse } from "../courseFacts";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  return pageMeta({
    title: fit([`${c.title} course in Bengaluru`, `${c.title} course`], TITLE_MAX),
    description: fit([`${c.summary} Free lessons, practice questions and a mock test.`, `${c.summary} Course in Bengaluru.`, c.summary], DESC_MAX),
    path: `/courses/${c.slug}/`,
  });
}

export default async function CoursePage({ params }: P) {
  const c = getCourse((await params).slug);
  if (!c) notFound();
  const fee = courseFee(c.slug), dates = forCourse("courseBatchDates", c.slug), refund = forCourse("courseRefundTerms", c.slug);
  const reply = fact("replyPromise");
  const unknown = [fee === null && "fee", dates === null && "batch dates"].filter(Boolean).join(" and ");
  return (
    <>
      <PageHead title={`${c.title} course`} sub={c.summary} crumbs={[["Courses", "/courses/"], [c.title, `/courses/${c.slug}/`]]} />
      <section className="page"><div className="w two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>What you will be able to do</h2>
          <ul>{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
          <h2>Free lessons</h2>
          <ul className="list">{c.lessons.map((l, i) => <li key={l.slug}><Link href={`/study-materials/${c.slug}/${l.slug}/`}>{i + 1}. {l.title}<small>{lessonMinutes(l)} min read</small></Link></li>)}</ul>
          <h2>Practise and test yourself</h2>
          <ul className="list">
            <li><Link href={`/practice/${c.slug}/`}>Practice questions<small>{plural(c.practice.length, "question")}, instant answers</small></Link></li>
            <li><Link href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}<small>{plural(c.mock.minutes, "minute")}, no account needed</small></Link></li>
          </ul>
          {guidesFor(c.slug).length > 0 && <>
            <h2>Free study guides</h2>
            <ul className="list">{guidesFor(c.slug).map((g) => <li key={g.slug}><Link href={guidePath(g)}>{g.title}<small>{g.minutes} min read</small></Link></li>)}</ul>
          </>}
        </div>
        <aside className="side" aria-label="Ask about this course">
          <span className="tag" style={{ justifySelf: "start" }}>{has("courseDurations") ? `${plural(c.weeks, "week")} · ${c.level}` : c.level}</span>
          <h2>Ask about this course</h2>
          {(fee || dates || refund) && <ul className="cfacts">{fee && <li><b>Fee</b> {fee}</li>}{dates && <li><b>Next dates</b> {dates}</li>}{refund && <li><b>Refunds</b> {refund}</li>}</ul>}
          <p className="mut">{unknown ? `Ask for the current ${unknown}.` : "Tell us a little about you."}{reply ? ` We reply ${reply}.` : ""}</p>
          <LeadForm variant="student" title="Send your question" defaultArea="A course" topic={c.title} />
        </aside>
      </div></section>
      {/* No hasCourseInstance: dates and mode are not confirmed, and search engines should not be told more than the page says. */}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Course", name: c.title, description: c.summary, url: `${site.url}/courses/${c.slug}/`,
        provider: { "@type": "EducationalOrganization", "@id": `${site.url}/#org`, name: site.name, sameAs: site.url } }} />
    </>
  );
}
