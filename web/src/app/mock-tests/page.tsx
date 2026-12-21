import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { courses } from "@/lib/content";

export const metadata: Metadata = { title: "Free Timed Mock Tests with Answer Review", description: "Timed, scored mock tests with question-by-question review for AI, web development, data analytics and placement aptitude.", alternates: { canonical: "/mock-tests/" } };
export default function MockIndex() {
  return (
    <>
      <PageHead title="Mock tests" sub="Timed. Scored. Reviewed, question by question. Your scores are saved to your dashboard." crumbs={[["Mock tests", "/mock-tests/"]]} sample="Sample tests" />
      <section className="page"><div className="w"><ul className="list">
        {courses.map((c) => <li key={c.mock.slug}><Link href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}<small>{c.mock.questions.length} questions · {c.mock.minutes} min</small></Link></li>)}
      </ul></div></section>
    </>
  );
}
