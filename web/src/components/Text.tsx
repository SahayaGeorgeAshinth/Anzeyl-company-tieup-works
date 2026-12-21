import { Fragment } from "react";
// Server-side word splitting (the preview did this in the browser). Same markup, no layout shift.
export function Words({ lines }: { lines: string[] }) {
  let i = 0;
  return <>{lines.map((line, li) => (
    <Fragment key={li}>
      {li > 0 && <br />}
      {line.split(/(\s+)/).map((w, wi) => (/^\s+$/.test(w) || !w ? w : <span key={wi} className="wd" style={{ ["--i" as string]: i++ }}>{w}</span>))}
    </Fragment>
  ))}</>;
}
export function Statement({ text }: { text: string }) {
  let i = 0;
  return <p className="statement">{text.split(/(\s+)/).map((w, wi) => (/^\s+$/.test(w) ? w : <span key={wi} className="sw" style={{ ["--i" as string]: i++ }}>{w}</span>))}</p>;
}
export function Marquee({ label, items }: { label: string; items: string[] }) {
  return (
    <section className="strip"><div className="w"><p>{label}</p>
      <div className="mq" aria-hidden="true"><div>{[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}</div></div>
    </div></section>
  );
}
export function JsonLd({ data }: { data: object }) {
  // JSON-LD is data, not script; escape "<" so it can never close the tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
