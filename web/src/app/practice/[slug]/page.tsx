import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { Practice } from "@/components/Practice";
import { DESC_MAX, TITLE_MAX, fit, mid } from "@/components/studentText";
import { courses, getCourse } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  const about = `Free ${mid(c.title)} practice questions with the reason for every answer.`;
  return pageMeta({
    title: fit([`${c.title} practice questions`, `${c.title} practice`], TITLE_MAX),
    description: fit([`${about} Check one at a time, then take the free timed mock test. No account needed.`, `${about} Then take the free timed mock test.`, about], DESC_MAX),
    path: `/practice/${c.slug}/`,
  });
}
export default async function PracticePage({ params }: P) {
  const c = getCourse((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHead title={`${c.title} practice questions`} crumbs={[["Practice", "/practice/"], [c.title, `/practice/${c.slug}/`]]} />
      <section className="page"><div className="w two-col">
        <Practice course={c.slug} questions={c.practice} />
        <aside className="side"><h2>Next step</h2><p className="mut">Take the timed mock test to see where you stand.</p><Link className="btn pri" href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}</Link><Link className="btn gh" href={`/courses/${c.slug}/`}>Back to the course</Link></aside>
      </div></section>
    </>
  );
}
