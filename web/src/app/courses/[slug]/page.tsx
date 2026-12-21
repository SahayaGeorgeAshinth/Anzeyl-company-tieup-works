import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/Text";
import { LeadForm } from "@/components/LeadForm";
import { courses, getCourse } from "@/lib/content";
import { guidesFor } from "@/lib/guides";
import { site } from "@/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  return { title: `${c.title} course in Bengaluru`, description: c.summary, alternates: { canonical: `/courses/${c.slug}/` } };
}

export default async function CoursePage({ params }: P) {
  const c = getCourse((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHead title={c.title} sub={c.summary} crumbs={[["Courses", "/courses/"], [c.title, `/courses/${c.slug}/`]]} sample="Sample syllabus" />
      <section className="page"><div className="w two-col">
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>What you will be able to do</h2>
          <ul>{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
          <h2>Study materials</h2>
          <ul className="list">{c.lessons.map((l, i) => <li key={l.slug}><Link href={`/study-materials/${c.slug}/${l.slug}/`}>{i + 1}. {l.title}<small>{l.minutes} min read</small></Link></li>)}</ul>
          <h2>Practise and test yourself</h2>
          <ul className="list">
            <li><Link href={`/practice/${c.slug}/`}>Practice questions<small>{c.practice.length} questions, instant answers</small></Link></li>
            <li><Link href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}<small>{c.mock.minutes} minutes, scored</small></Link></li>
          </ul>
          {guidesFor(c.slug).length > 0 && <>
            <h2>Free study guides</h2>
            <ul className="list">{guidesFor(c.slug).map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}/`}>{g.title}<small>{g.minutes} min read</small></Link></li>)}</ul>
          </>}
        </div>
        <aside className="side" aria-label="Enrol">
          <span className="tag" style={{ justifySelf: "start" }}>{c.weeks} weeks · {c.level}</span>
          <h3>Join the next batch</h3>
          <p className="mut">Tell us a little about you and the team calls you back the same working day.</p>
          <LeadForm variant="student" title="Ask about this course" />
        </aside>
      </div></section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Course", name: c.title, description: c.summary, url: `${site.url}/courses/${c.slug}/`,
        provider: { "@type": "EducationalOrganization", name: site.name, sameAs: site.url },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "Blended", courseWorkload: `P${c.weeks}W`, location: { "@type": "Place", name: "Anzeyl Solutions, HSR Layout, Bengaluru" } } }} />
    </>
  );
}
