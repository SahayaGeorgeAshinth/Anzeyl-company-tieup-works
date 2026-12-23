import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { courses, lessonMinutes } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "Free Study Materials: AI, Web, Data and Aptitude", description: "Free lessons from Anzeyl Solutions on AI, web development, data analytics and aptitude. Read them on your phone, then try the practice questions.", path: "/study-materials/" });

export default function Materials() {
  return (
    <>
      <PageHead title="Free study materials" sub="Practical lessons you can read on your phone, with practice questions for every course." crumbs={[["Study materials", "/study-materials/"]]} />
      <section className="page"><div className="w" style={{ display: "grid", gap: 96 }}>
        {courses.map((c) => (
          <div key={c.slug}>
            <h2 style={{ marginBottom: 40 }}>{c.title}</h2>
            <ul className="list">{c.lessons.map((l, i) => <li key={l.slug}><Link href={`/study-materials/${c.slug}/${l.slug}/`}>{i + 1}. {l.title}<small>{lessonMinutes(l)} min read</small></Link></li>)}</ul>
          </div>
        ))}
      </div></section>
    </>
  );
}
