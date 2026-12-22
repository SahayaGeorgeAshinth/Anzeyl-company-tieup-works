import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { plural } from "@/components/studentText";
import { courses } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Free Timed Mock Tests with Answer Review", description: "Free timed mock tests for AI, web development, data analytics and placement aptitude. See your score and every answer explained. No account needed.", path: "/mock-tests/" });
export default function MockIndex() {
  return (
    <>
      <PageHead title="Free timed mock tests" sub="Timed, scored and reviewed question by question. No account needed. Create a free one only if you want to save your scores." crumbs={[["Mock tests", "/mock-tests/"]]} />
      <section className="page"><div className="w"><h2 className="vh">Tests by course</h2><ul className="list">
        {courses.map((c) => <li key={c.mock.slug}><Link href={`/mock-tests/${c.mock.slug}/`}>{c.mock.title}<small>{plural(c.mock.questions.length, "question")} · {c.mock.minutes} min</small></Link></li>)}
      </ul></div></section>
    </>
  );
}
