import Link from "next/link";
import { PageHead } from "./PageHead";
import { Contact } from "./Contact";
import { Faq } from "./Faq";
import { Rich, slugify } from "./Rich";
import { CopyBlock } from "./CopyBlock";
import { BotDemo } from "./BotDemo";
import { TypingCost } from "./TypingCost";
import { Proof } from "./Proof";
import { JsonLd } from "./Text";
import { scripts } from "@/app/services/_content/bot";
import { howSteps } from "@/app/services/_content/how";
import type { Section, ServiceContent } from "@/app/services/_content/types";
import { fact, has } from "@/lib/facts";
import { waText } from "@/lib/leadContext";
import { site, waLink } from "@/site";

function Pairs({ items }: { items: [string, string][] }) {
  return <dl className="pairs">{items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}</dl>;
}
function Table({ caption, head, rows }: NonNullable<Section["table"]>) {
  return (
    <div className="gtable"><p className="cap">{caption}</p>
      {/* Wide tables scroll sideways inside this box, so it needs keyboard focus. */}
      <div className="gts" role="region" aria-label={caption} tabIndex={0}>
        <table>
          <thead><tr>{head.map((h, i) => h ? <th key={i} scope="col">{h}</th> : <td key={i} />)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}><Rich text={c} /></td> : <th key={i} scope="row"><Rich text={c} /></th>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
function Block({ s, demo }: { s: Section; demo?: ServiceContent["demo"] }) {
  const id = slugify(s.h);
  const steps = s.steps && <ol className="flow">{s.steps.map(([who, what], i) => <li key={i}><b>{who}</b><p><Rich text={what} /></p></li>)}</ol>;
  return (
    <section aria-labelledby={id}>
      {s.label && <p className="tag exl">{s.label}</p>}
      <h2 className="sechead" id={id}>{s.h}</h2>
      {s.sub && <p className="ssub">{s.sub}</p>}
      {demo ? <div className="withdemo">{steps}<BotDemo script={scripts[demo]} /></div> : steps}
      {s.list && <ul className="slist">{s.list.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>}
      {s.ordered && <ol className="slist">{s.ordered.map((x) => <li key={x}><Rich text={x} /></li>)}</ol>}
      {s.pairs && <Pairs items={s.pairs} />}
      {s.cases && <div className="cases">{s.cases.map((c) => <div key={c.title}><h3>{c.title}</h3><dl>{c.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}</dl></div>)}</div>}
      {s.table && <Table {...s.table} />}
      {s.copy && <CopyBlock label={s.copy.label} text={s.copy.text} />}
      {s.tool === "typing-cost" && <TypingCost />}
      {s.after && <p className="safter"><Rich text={s.after} /></p>}
    </section>
  );
}
export function HowSteps() {
  return (
    <div className="steps">
      {howSteps().map(([h, p], i) => <div className="step" key={h}><div className="n" aria-hidden="true">0{i + 1}</div><h3>{h}</h3><p>{p}</p></div>)}
    </div>
  );
}

export function ServicePage({ c, h1, name, path, area, topic, description, crumbs }: {
  c: ServiceContent; h1: string; name: string; path: string; area: string; topic: string; description: string; crumbs: [string, string][];
}) {
  const reply = fact("replyPromise"), { costs } = c;
  return (
    <>
      <PageHead title={h1} sub={c.answer} crumbs={crumbs}>
        <div className="ctas"><a className="btn or" href="#contact">Tell us your problem</a><a className="btn gh" href={waLink(waText(path))} data-ev="click_whatsapp" rel="noopener">WhatsApp us</a></div>
      </PageHead>
      <section className="page svc"><div className="w stackx">
        <Block s={c.flow} demo={c.demo} />
        {c.detail.map((s) => <Block key={s.h} s={s} />)}
        <section aria-labelledby="includes"><h2 className="sechead" id="includes">What a build includes</h2><Pairs items={c.includes} /></section>
        <section aria-labelledby="needs"><h2 className="sechead" id="needs">What we need from you</h2><ul className="slist">{c.needs.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
        <section aria-labelledby="costs">
          <h2 className="sechead" id="costs">What it costs</h2>
          <p className="ssub">{has("writtenQuoteFirst") ? "The price depends on the work, so you get a written quote before anything starts. These are the things that change it." : "The price depends on the work. These are the things that change it."}</p>
          <Pairs items={costs.moves} />
          <div className="cases two">
            <div><h3>You pay once</h3><ul className="slist">{costs.once.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><h3>{costs.every ?? "You keep paying"}</h3><dl>{costs.ongoing.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
          </div>
          {costs.notes?.map((n) => <p className="safter" key={n}><Rich text={n} /></p>)}
        </section>
        <section aria-labelledby="not-for"><h2 className="sechead" id="not-for">When you should not hire us for this</h2><Pairs items={c.notFor} /></section>
        <section aria-labelledby="how"><h2 className="sechead" id="how">How we would work</h2><HowSteps /></section>
        <Proof />
      </div></section>
      <Faq heading="Questions people ask." items={c.faq} />
      <Contact heading={c.contact} lead={`One line is enough.${reply ? ` We reply ${reply}.` : ""}`} area={area} topic={topic} />
      <section className="sec related"><div className="w"><h2 className="sechead">Read next</h2><ul className="list">{c.related.map(([label, href, why]) => <li key={href}><Link href={href}><span>{label}</span><small>{why}</small></Link></li>)}</ul></div></section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name, description, serviceType: topic, url: `${site.url}${path}`, provider: { "@id": `${site.url}/#org` }, areaServed: { "@type": "Country", name: "India" } }} />
    </>
  );
}
