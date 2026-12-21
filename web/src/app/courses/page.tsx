import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { courses } from "@/lib/content";

export const metadata: Metadata = {
  title: "AI, Web Development and Data Courses in Bengaluru",
  description: "AI and machine learning, full stack web development, data analytics and aptitude courses with study materials, practice questions and mock tests. Anzeyl Solutions, Bengaluru.",
  alternates: { canonical: "/courses/" },
};

export default function Courses() {
  return (
    <>
      <PageHead title="Pick a track. Learn by building." sub="Every course comes with study materials, topic-wise practice and a timed mock test, all in one portal." crumbs={[["Courses", "/courses/"]]} sample="Sample courses until Anzeyl sends the real syllabus" />
      <section className="page"><div className="w">
        <div className="grid3">
          {courses.map((c, i) => (
            <Link key={c.slug} href={`/courses/${c.slug}/`} className={`ccard${i === 1 ? " dk" : ""}`}>
              <span className="t">{c.level}</span>
              <h3>{c.title}</h3>
              <p>{c.summary}</p>
              <div className="meta"><span>{c.weeks} weeks</span><span>{c.lessons.length} lessons</span><span>Mock test</span></div>
            </Link>
          ))}
        </div>
      </div></section>
    </>
  );
}
