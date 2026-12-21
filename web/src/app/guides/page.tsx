import Link from "next/link";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/Text";
import { guides } from "@/lib/guides";
import { getCourse } from "@/lib/content";
import { site } from "@/site";

export const metadata: Metadata = {
  title: "Free Study Guides: AI, Coding, Data and Aptitude",
  description: "Free, plain-English study guides for students: machine learning, Python, full stack development, SQL, data analytics, aptitude and placements.",
  alternates: { canonical: "/guides/" },
};

export default function Guides() {
  return (
    <>
      <PageHead title="Free study guides" sub="Plain-English guides to the skills companies hire for, each with a step-by-step plan and free practice to go with it." crumbs={[["Study guides", "/guides/"]]} />
      <section className="page"><div className="w">
        <div className="grid3 gcards">
          {guides.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}/`} className="ccard">
              <span className="t">{g.course ? getCourse(g.course)?.title : "Internships and careers"}</span>
              <h2 className="gt">{g.title}</h2>
              <p>{g.description}</p>
              <div className="meta"><span>{g.minutes} min read</span></div>
            </Link>
          ))}
        </div>
      </div></section>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "Free study guides",
        itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/guides/${g.slug}/`, name: g.title })),
      }} />
    </>
  );
}
