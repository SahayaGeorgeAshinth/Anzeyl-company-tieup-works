import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/Text";
import { Rich, slugify, fmtDate } from "@/components/Rich";
import { guides, getGuide } from "@/lib/guides";
import { getCourse } from "@/lib/content";
import { site } from "@/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  const url = `/guides/${g.slug}/`;
  return {
    title: g.seo, description: g.description, alternates: { canonical: url },
    openGraph: { type: "article", title: g.title, description: g.description, url, publishedTime: g.published, modifiedTime: g.updated },
  };
}

export default async function GuidePage({ params }: P) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const c = g.course ? getCourse(g.course) : undefined;
  const related = [...guides.filter((x) => x.slug !== g.slug && x.course === g.course), ...guides.filter((x) => x.slug !== g.slug && x.course !== g.course)].slice(0, 3);
  const url = `${site.url}/guides/${g.slug}/`;
  return (
    <>
      <PageHead title={g.title} sub={`${g.minutes} min read · Updated ${fmtDate(g.updated)}`} crumbs={[["Study guides", "/guides/"], [g.title, `/guides/${g.slug}/`]]} />
      <section className="page"><div className="w two-col">
        <article className="prose guide">
          {g.intro.map((p, i) => <p key={i} className={i === 0 ? "lede" : undefined}><Rich text={p} /></p>)}
          <div className="tldr">
            <p className="tl">Key takeaways</p>
            <ul>{g.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="toc" role="navigation" aria-label="In this guide">
            <p className="tl">In this guide</p>
            <ol>{g.sections.map((s) => <li key={s.h}><a href={`#${slugify(s.h)}`}>{s.h}</a></li>)}<li><a href="#faq">Common questions</a></li></ol>
          </div>
          {g.sections.map((s) => {
            const L = s.ordered ? "ol" : "ul";
            return (
              <section key={s.h} aria-labelledby={slugify(s.h)}>
                <h2 id={slugify(s.h)}>{s.h}</h2>
                {s.p?.map((p, i) => <p key={i}><Rich text={p} /></p>)}
                {s.list && <L className={s.ordered ? "steps-l" : undefined}>{s.list.map((t) => <li key={t}><Rich text={t} /></li>)}</L>}
                {s.after?.map((p, i) => <p key={`a${i}`}><Rich text={p} /></p>)}
              </section>
            );
          })}
          <h2 id="faq">Common questions</h2>
          <div className="faq">
            {g.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </article>
        <aside className="side" aria-label="Go further">
          {c ? (
            <>
              <span className="t">Go further</span>
              <h3>{c.title}</h3>
              <p className="mut">{c.summary}</p>
              <Link className="btn pri" href={`/courses/${c.slug}/`}>See the course</Link>
              <Link className="btn gh" href={`/practice/${c.slug}/`}>Free practice questions</Link>
              <Link className="mut" style={{ fontSize: 14 }} href="/students/#contact">Ask about this course</Link>
            </>
          ) : (
            <>
              <span className="t">Go further</span>
              <h3>Internships at Anzeyl</h3>
              <p className="mut">Learn a track, practise with mock tests, and work on real projects with our team.</p>
              <Link className="btn pri" href="/students/">See internships</Link>
              <Link className="btn gh" href="/courses/">Browse courses</Link>
              <Link className="mut" style={{ fontSize: 14 }} href="/students/#contact">Ask a question</Link>
            </>
          )}
        </aside>
      </div></section>
      <section className="sec related" aria-labelledby="rel-h"><div className="w">
        <h2 id="rel-h">More study guides</h2>
        <div className="grid3 gcards">
          {related.map((r) => (
            <Link key={r.slug} href={`/guides/${r.slug}/`} className="ccard">
              <span className="t">{r.course ? getCourse(r.course)?.title : "Internships and careers"}</span>
              <h3 className="gt">{r.title}</h3>
              <div className="meta"><span>{r.minutes} min read</span></div>
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 32 }}><Link className="btn gh" href="/guides/">All study guides</Link></p>
      </div></section>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description,
        datePublished: g.published, dateModified: g.updated, mainEntityOfPage: url, url, inLanguage: "en-IN",
        image: `${site.url}/og.png`,
        author: { "@type": "Organization", name: site.name, url: site.url },
        publisher: { "@type": "Organization", name: site.name, url: site.url, logo: { "@type": "ImageObject", url: `${site.url}/logo.png` } },
        ...(c ? { about: { "@type": "Course", name: c.title, url: `${site.url}/courses/${c.slug}/`, provider: { "@type": "Organization", name: site.name } } } : {}),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }} />
    </>
  );
}
