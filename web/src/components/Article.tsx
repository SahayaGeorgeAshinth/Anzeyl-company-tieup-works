import Link from "next/link";
import { PageHead } from "./PageHead";
import { JsonLd } from "./Text";
import { Rich, plain, slugify, fmtDate } from "./Rich";
import { CopyBlock } from "./CopyBlock";
import { Contact } from "./Contact";
import { guidePath, relatedTo, type Block, type Guide } from "@/lib/guides";
import { getCourse } from "@/lib/content";
import { faqData } from "./Faq";
import { site } from "@/site";

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p": return <p><Rich text={b.x} /></p>;
    case "h3": return <h3><Rich text={b.x} /></h3>;
    case "note": return <p className="gnote"><Rich text={b.x} /></p>;
    case "ul": return <ul>{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>;
    case "ol": return <ol className="steps-l">{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ol>;
    case "code": return <CopyBlock code text={b.x} label={b.caption ?? b.lang} />;
    case "copy": return <CopyBlock text={b.x} label={b.label} />;
    case "table": return (
      <div className="gtable">
        {/* The caption sits outside the scrolling part, so it stays whole when a wide table is scrolled on a phone. */}
        {b.caption && <div className="cap"><Rich text={b.caption} /></div>}
        <div className="gts" tabIndex={0} role="region" aria-label={b.caption ? plain(b.caption) : "Table"}><table>
          <thead><tr>{b.head.map((h, i) => <th key={i} scope="col"><Rich text={h} /></th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row"><Rich text={c} /></th> : <td key={j}><Rich text={c} /></td>))}</tr>)}</tbody>
        </table></div>
      </div>
    );
  }
}

// One next step in the middle of the article, matched to what the reader is working on.
function NextStep({ g }: { g: Guide }) {
  const c = g.course ? getCourse(g.course) : undefined;
  if (g.audience === "business") return (
    <aside className="gcta" aria-label="Get help with this">
      <p><b>Working on this now?</b> Tell us the problem and we&apos;ll say plainly whether you need custom software, a ready-made tool or nothing yet.</p>
      <a className="btn or" href="#contact">Ask about this</a>
    </aside>
  );
  return (
    <aside className="gcta" aria-label="Practise this">
      <p><b>{c ? "Check what you remember." : "Want real project experience?"}</b> {c ? `Free ${c.title} practice questions, with the explanation as soon as you answer.` : "See how internships at Anzeyl work before you apply anywhere."}</p>
      <Link className="btn or" href={c ? `/practice/${c.slug}/` : "/internships/"}>{c ? "Start practising" : "See internships"}</Link>
    </aside>
  );
}

export function Article({ g }: { g: Guide }) {
  const biz = g.audience === "business";
  const hub: [string, string] = biz ? ["Business guides", "/business-guides/"] : ["Study guides", "/guides/"];
  const path = guidePath(g), url = `${site.url}${path}`;
  const c = g.course ? getCourse(g.course) : undefined;
  // Answers about Anzeyl itself stay on the page but out of the FAQ data, because they rest on facts it may not have confirmed.
  const general = g.faq.filter((f) => !/anzeyl/i.test(f.join(" "))).map(([q, a]): [string, string] => [q, plain(a)]);
  return (
    <>
      <PageHead title={g.title} sub={`${g.minutes} min read · Updated ${fmtDate(g.updated)}`} crumbs={[hub, [g.title, path]]} />
      <section className="page"><div className="w two-col">
        <article className="prose guide">
          {g.intro.map((p, i) => <p key={i} className={i === 0 ? "lede" : undefined}><Rich text={p} /></p>)}
          <div className="tldr">
            <p className="tl">Key takeaways</p>
            <ul>{g.takeaways.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
          </div>
          <div className="toc" role="navigation" aria-label="In this guide">
            <p className="tl">In this guide</p>
            <ol>{g.sections.map((s) => <li key={s.h}><a href={`#${slugify(s.h)}`}>{s.h}</a></li>)}<li><a href="#faq">Common questions</a></li></ol>
          </div>
          {g.sections.map((s, i) => (
            <section key={s.h} aria-labelledby={slugify(s.h)}>
              <h2 id={slugify(s.h)}>{s.h}</h2>
              {s.blocks.map((b, k) => <BlockView key={k} b={b} />)}
              {i === 1 && <NextStep g={g} />}
            </section>
          ))}
          <h2 id="faq">Common questions</h2>
          <div className="faq">
            {g.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p><Rich text={a} /></p></details>)}
          </div>
          {g.sources.length > 0 && <>
            <h2 id="sources">Sources</h2>
            <ul className="gsrc">{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.title}</a></li>)}</ul>
          </>}
          <p className="gby">By {site.name}. AI helps us write and check these guides. <Link href="/how-we-make-guides/">How we make them, and how to report a mistake</Link>.</p>
        </article>
        <aside className="side" aria-label="Go further">
          <span className="t">Go further</span>
          {biz ? <>
            <h3>Talk it through with us</h3>
            <p className="mut">Describe the problem in a line. Anzeyl builds AI and custom software, so weigh our advice knowing that.</p>
            <a className="btn pri" href="#contact">Tell us the problem</a>
            <Link className="btn gh" href={g.service ? `/services/${g.service}/` : "/services/"}>{g.service ? "See this service" : "See all services"}</Link>
            <Link className="mut" style={{ fontSize: 14 }} href="/tools/project-brief/">Write a project brief first</Link>
          </> : c ? <>
            <h3>{c.title}</h3>
            <p className="mut">{c.summary}</p>
            <Link className="btn pri" href={`/courses/${c.slug}/`}>See the course</Link>
            <Link className="btn gh" href={`/mock-tests/${c.mock.slug}/`}>Take the practice test</Link>
            <Link className="mut" style={{ fontSize: 14 }} href="/internships/">Internships at Anzeyl</Link>
          </> : <>
            <h3>Internships at Anzeyl</h3>
            <p className="mut">See how they work and what we state up front before you apply.</p>
            <Link className="btn pri" href="/internships/">See internships</Link>
            <Link className="btn gh" href="/tools/internship-readiness/">Check if you&apos;re ready</Link>
            <Link className="mut" style={{ fontSize: 14 }} href="/courses/">Browse courses</Link>
          </>}
        </aside>
      </div></section>
      {biz && <Contact variant="business" heading="Tell us what you're trying to fix." lead="A line is enough. We'll tell you if a ready-made tool would do the job." topic={g.topic ?? g.title} />}
      <section className="sec related" aria-labelledby="rel-h"><div className="w">
        <h2 id="rel-h">Read next</h2>
        <GuideCards list={relatedTo(g)} />
        <p style={{ marginTop: 32 }}><Link className="btn gh" href={hub[1]}>All {hub[0].toLowerCase()}</Link></p>
      </div></section>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description,
        datePublished: g.published, dateModified: g.updated, mainEntityOfPage: url, url, isPartOf: { "@id": `${site.url}/#website` }, inLanguage: "en-IN", image: `${site.url}/og.png`,
        author: { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url },
        publisher: { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: { "@type": "ImageObject", url: `${site.url}/logo.png` } },
        ...(g.sources.length ? { citation: g.sources.map((s) => s.url) } : {}),
      }} />
      {general.length > 0 && <JsonLd data={faqData(general)} />}
    </>
  );
}

export function GuideCards({ list, heading: H = "h3" }: { list: Guide[]; heading?: "h2" | "h3" }) {
  return (
    <div className="grid3 gcards">
      {list.map((g) => (
        <Link key={g.slug} href={guidePath(g)} className="ccard">
          <span className="t">{g.cluster}</span>
          <H className="gt">{g.title}</H>
          <p>{g.description}</p>
          <div className="meta"><span>{g.minutes} min read</span></div>
        </Link>
      ))}
    </div>
  );
}

/** The index page for one audience: a jump list of groups, then the articles in each. */
export function GuideIndex({ list }: { list: Guide[] }) {
  const m = new Map<string, Guide[]>();
  for (const g of list) m.set(g.cluster, [...(m.get(g.cluster) ?? []), g]);
  const groups = [...m];
  return (
    <section className="page"><div className="w">
      {groups.length > 1 && <div className="gjump" role="navigation" aria-label="Topics">{groups.map(([n, l]) => <a key={n} href={`#${slugify(n)}`}>{n}<small>{l.length}</small></a>)}</div>}
      {groups.map(([n, l]) => (
        <section key={n} className="ggroup" aria-labelledby={slugify(n)}>
          <h2 id={slugify(n)}>{n}</h2>
          <GuideCards list={l} />
        </section>
      ))}
    </div></section>
  );
}
