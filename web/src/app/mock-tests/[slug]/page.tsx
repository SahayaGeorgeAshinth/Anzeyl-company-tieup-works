import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { MockTest } from "@/components/MockTest";
import { courses, getMock } from "@/lib/content";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.mock.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = getMock((await params).slug);
  return c ? { title: c.mock.title, description: `Free ${c.mock.minutes}-minute, ${c.mock.questions.length}-question ${c.title.toLowerCase()} mock test. Scored on submit with a question-by-question review, saved to your dashboard.`, alternates: { canonical: `/mock-tests/${c.mock.slug}/` } } : {};
}
export default async function MockPage({ params }: P) {
  const c = getMock((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHead title={c.mock.title} crumbs={[["Mock tests", "/mock-tests/"], [c.mock.title, `/mock-tests/${c.mock.slug}/`]]} />
      <section className="page"><div className="w" style={{ maxWidth: 900 }}>
        <MockTest slug={c.mock.slug} title={c.mock.title} minutes={c.mock.minutes} questions={c.mock.questions} />
      </div></section>
    </>
  );
}
