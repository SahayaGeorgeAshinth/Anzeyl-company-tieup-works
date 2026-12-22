import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { plural } from "@/components/studentText";
import { courses } from "@/lib/content";
import { has } from "@/lib/facts";
import { pageMeta } from "@/lib/meta";
import { courseFee } from "./courseFacts";

export const metadata = pageMeta({
  title: "AI, Web Development and Data Courses in Bengaluru",
  description: "Courses in AI, web development, data analytics and aptitude from Anzeyl Solutions in HSR Layout, with free lessons, practice questions and mock tests.",
  path: "/courses/",
});

export default function Courses() {
  return (
    <>
      <PageHead title="AI, web development and data courses in Bengaluru" sub="Pick a track. Learn by building. Every course has free lessons, practice questions and a timed mock test you can try before you ask about joining." crumbs={[["Courses", "/courses/"]]} />
      <section className="page"><div className="w">
        <div className="grid3">
          {courses.map((c, i) => {
            const fee = courseFee(c.slug);
            return (
              <Link key={c.slug} href={`/courses/${c.slug}/`} className={`ccard${i === 1 ? " dk" : ""}`}>
                <span className="t">{c.level}</span>
                <h2>{c.title}</h2>
                <p>{c.summary}</p>
                <div className="meta">{has("courseDurations") && <span>{plural(c.weeks, "week")}</span>}{fee && <span>{fee}</span>}<span>{plural(c.lessons.length, "free lesson")}</span><span>Mock test</span></div>
              </Link>
            );
          })}
        </div>
      </div></section>
    </>
  );
}
