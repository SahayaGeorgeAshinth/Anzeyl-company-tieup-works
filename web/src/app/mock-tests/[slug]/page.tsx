import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { MockTest } from "@/components/MockTest";
import { DESC_MAX, TITLE_MAX, fit, mid, plural } from "@/components/studentText";
import { courses, getMock, lessonMinutes } from "@/lib/content";
import { guidesFor, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.mock.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getMock((await params).slug);
  if (!c) return {};
  const about = `Free ${c.mock.minutes}-minute ${mid(c.title)} mock test with ${plural(c.mock.questions.length, "question")}.`;
  return pageMeta({
    title: fit([`Free ${mid(c.mock.title)}`, c.mock.title], TITLE_MAX),
    description: fit([`${about} See your score and the reason for every answer at once. No account needed.`, `${about} Score and answers at once, no account needed.`, `${about} No account needed.`], DESC_MAX),
    path: `/mock-tests/${c.mock.slug}/`,
  });
}
export default async function MockPage({ params }: P) {
  const c = getMock((await params).slug);
  if (!c) notFound();
  const guide = guidesFor(c.slug)[0];
  return (
    <>
      <PageHead title={c.mock.title} sub={`A free, timed test for the ${mid(c.title)} course, scored as soon as you submit.`} crumbs={[["Mock tests", "/mock-tests/"], [c.mock.title, `/mock-tests/${c.mock.slug}/`]]} />
      <section className="page"><div className="w" style={{ maxWidth: 900 }}>
        <MockTest slug={c.mock.slug} course={c.slug} minutes={c.mock.minutes} questions={c.mock.questions}>
          {/* From the practice set, whose answers are public. The real test's answers never reach the page. */}
          <section className="sampleq" aria-labelledby="sq-h">
            <h2 id="sq-h">Try two questions first</h2>
            <p className="mut">These come from the practice set, so they are not in the timed test.</p>
            {c.practice.slice(0, 2).map((q) => (
              <div className="qcard" key={q.id}>
                <h3>{q.q}</h3>
                <ol>{q.options.map((o) => <li key={o}>{o}</li>)}</ol>
                <details><summary>Show the answer</summary><p className="explain"><b>{q.options[q.answer]}</b>{q.explain}</p></details>
              </div>
            ))}
          </section>
          <section className="sampleq" aria-labelledby="rd-h">
            <h2 id="rd-h">Read these first</h2>
            <ul className="list">
              {c.lessons.map((l) => <li key={l.slug}><Link href={`/study-materials/${c.slug}/${l.slug}/`}>{l.title}<small>{lessonMinutes(l)} min read</small></Link></li>)}
              <li><Link href={`/practice/${c.slug}/`}>{c.title} practice questions<small>{plural(c.practice.length, "question")}</small></Link></li>
              {guide && <li><Link href={guidePath(guide)}>{guide.title}<small>{guide.minutes} min read</small></Link></li>}
            </ul>
          </section>
        </MockTest>
      </div></section>
    </>
  );
}
