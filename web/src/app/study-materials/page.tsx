import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { courses } from "@/lib/content";

export const metadata: Metadata = { title: "Free Study Materials: AI, Web, Data and Aptitude", description: "Free study materials from Anzeyl Solutions: short, practical lessons on AI, web development, data analytics and aptitude.", alternates: { canonical: "/study-materials/" } };

export default function Materials() {
  return (
    <>
      <PageHead title="Study materials" sub="Short, practical lessons you can read on your phone. Each one ends with practice questions." crumbs={[["Study materials", "/study-materials/"]]} sample="Sample lessons" />
      <section className="page"><div className="w" style={{ display: "grid", gap: 96 }}>
        {courses.map((c) => (
          <div key={c.slug}>
            <h2 style={{ marginBottom: 40 }}>{c.title}</h2>
            <ul className="list">{c.lessons.map((l, i) => <li key={l.slug}><Link href={`/study-materials/${c.slug}/${l.slug}/`}>{i + 1}. {l.title}<small>{l.minutes} min read</small></Link></li>)}</ul>
          </div>
        ))}
      </div></section>
    </>
  );
}
