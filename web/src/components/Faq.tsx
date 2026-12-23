import { JsonLd } from "./Text";

export type QA = [question: string, answer: string];
export const faqData = (items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

// Questions people ask before they get in touch. Native <details>, so it works without JS.
// FAQPage data is off unless a page sets `data`: use it only when no answer rests on something Anzeyl has not confirmed.
export function Faq({ heading, sub, items, note, data = false }: { heading: string; sub?: string; items: QA[]; note?: string; data?: boolean }) {
  return (
    <section className="sec faq-sec" id="faq" aria-labelledby="faq-h"><div className="w">
      <div className="shead"><div className="r"><h2 id="faq-h">{heading}</h2>{sub && <p>{sub}</p>}</div></div>
      <div className="faq">
        {items.map(([q, a], i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      {note && <p className="note">{note}</p>}
      {data && <JsonLd data={faqData(items)} />}
    </div></section>
  );
}
