import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/Text";
import { courses, getCourse } from "@/lib/content";
import { site } from "@/site";

type P = { params: Promise<{ course: string; lesson: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.flatMap((c) => c.lessons.map((l) => ({ course: c.slug, lesson: l.slug })));
const find = async (params: P["params"]) => {
  const p = await params;
  const c = getCourse(p.course);
  const i = c?.lessons.findIndex((l) => l.slug === p.lesson) ?? -1;
  return c && i >= 0 ? { c, l: c.lessons[i]!, i } : null;
};
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const f = await find(params);
  if (!f) return {};
  const both = `${f.l.title}: ${f.c.title} lesson`;
  const desc = `${f.l.body[0]} A free ${f.l.minutes}-minute lesson from the ${f.c.title.toLowerCase()} course, with practice questions after.`;
  return { title: both.length <= 51 ? both : f.l.title, description: [desc, `${f.l.body[0]} Free lesson from Anzeyl, Bengaluru.`, f.l.body[0]].find((d) => d.length <= 170) ?? f.l.body[0], alternates: { canonical: `/study-materials/${f.c.slug}/${f.l.slug}/` } };
}

export default async function Lesson({ params }: P) {
  const f = await find(params);
  if (!f) notFound();
  const { c, l, i } = f;
  const prev = c.lessons[i - 1], next = c.lessons[i + 1];
  return (
    <>
      <PageHead title={l.title} sub={`${c.title} · Lesson ${i + 1} of ${c.lessons.length} · ${l.minutes} min read`} crumbs={[["Study materials", "/study-materials/"], [c.title, `/courses/${c.slug}/`], [l.title, `/study-materials/${c.slug}/${l.slug}/`]]} />
      <section className="page"><div className="w two-col">
        <article className="prose">{l.body.map((p, k) => <p key={k}>{p}</p>)}</article>
        <aside className="side" aria-label="Next steps">
          <h3>Check what stuck</h3>
          <p className="mut">Try the practice questions for this course. Answers and explanations show straight away.</p>
          <Link className="btn pri" href={`/practice/${c.slug}/`}>Practice questions</Link>
          {next ? <Link className="btn gh" href={`/study-materials/${c.slug}/${next.slug}/`}>Next: {next.title}</Link> : <Link className="btn gh" href={`/mock-tests/${c.mock.slug}/`}>Take the mock test</Link>}
          {prev && <Link href={`/study-materials/${c.slug}/${prev.slug}/`} className="mut" style={{ fontSize: 14 }}>Back to: {prev.title}</Link>}
        </aside>
      </div></section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "LearningResource", name: l.title, educationalLevel: c.level, timeRequired: `PT${l.minutes}M`, isPartOf: { "@type": "Course", name: c.title, url: `${site.url}/courses/${c.slug}/` }, provider: { "@type": "Organization", name: site.name } }} />
    </>
  );
}
