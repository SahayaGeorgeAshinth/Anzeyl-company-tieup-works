import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { plural } from "@/components/studentText";
import { courses } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Free Practice Questions: AI, Web, Data, Aptitude", description: "Free practice questions on AI, web development, data analytics and aptitude. Check each answer and read the reason straight away. No account needed.", path: "/practice/" });
export default function PracticeIndex() {
  return (
    <>
      <PageHead title="Free practice questions" sub="Check each answer, read the reason straight away, and build speed before the timed test. No account needed." crumbs={[["Practice", "/practice/"]]} />
      <section className="page"><div className="w"><h2 className="vh">Practice sets by course</h2><ul className="list">
        {courses.map((c) => <li key={c.slug}><Link href={`/practice/${c.slug}/`}>{c.title}<small>{plural(c.practice.length, "question")}</small></Link></li>)}
      </ul></div></section>
    </>
  );
}
