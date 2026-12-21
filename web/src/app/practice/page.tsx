import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { courses } from "@/lib/content";

export const metadata: Metadata = { title: "Free Practice Questions: AI, Web, Data and Aptitude", description: "Free topic-wise practice questions with instant answers and explanations: AI, web development, data analytics and aptitude.", alternates: { canonical: "/practice/" } };
export default function PracticeIndex() {
  return (
    <>
      <PageHead title="Practice questions" sub="Answer, see the explanation straight away, and build speed before the timed test." crumbs={[["Practice", "/practice/"]]} sample="Sample questions" />
      <section className="page"><div className="w"><ul className="list">
        {courses.map((c) => <li key={c.slug}><Link href={`/practice/${c.slug}/`}>{c.title}<small>{c.practice.length} questions</small></Link></li>)}
      </ul></div></section>
    </>
  );
}
