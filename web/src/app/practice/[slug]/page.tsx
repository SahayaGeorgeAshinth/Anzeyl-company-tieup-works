import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { Practice } from "@/components/Practice";
import { courses, getCourse } from "@/lib/content";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCourse((await params).slug);
  return c ? { title: `${c.title} practice questions`, description: `Free ${c.title.toLowerCase()} practice questions with instant answers and explanations. Practise topic by topic, then take the timed mock test. Anzeyl, Bengaluru.`, alternates: { canonical: `/practice/${c.slug}/` } } : {};
}
export default async function PracticePage({ params }: P) {
  const c = getCourse((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHead title={`${c.title}: practice`} crumbs={[["Practice", "/practice/"], [c.title, `/practice/${c.slug}/`]]} />
      <section className="page"><div className="w two-col">
        <Practice course={c.slug} questions={c.practice} />
        <aside className="side"><h3>Next step</h3><p className="mut">Take the timed mock test to see where you stand.</p><Link className="btn pri" href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}</Link><Link className="btn gh" href={`/courses/${c.slug}/`}>Back to the course</Link></aside>
      </div></section>
    </>
  );
}
