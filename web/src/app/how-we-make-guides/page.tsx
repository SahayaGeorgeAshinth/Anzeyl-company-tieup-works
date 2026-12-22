import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { isLive } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";
import { site } from "@/site";

export const metadata = pageMeta({
  title: "How We Write and Check Our Guides", path: "/how-we-make-guides/",
  description: "Who writes Anzeyl's guides, how AI helps us write, how facts and code are checked, and how to tell us about a mistake so we can fix it.",
});

// Say only what is really done (docs/ARTICLES.md holds the rules, scripts/articles.mjs the checks). A named reviewer goes
// here once a real person has agreed to it and does the reviews.
export default function HowWeMakeGuides() {
  return (
    <>
      <PageHead title="How we write and check our guides" sub="What AI does, what we check, and how to tell us when we got something wrong." crumbs={[["How we make guides", "/how-we-make-guides/"]]} />
      <section className="page"><div className="w"><article className="prose">
        <h2 style={{ marginTop: 0 }}>Who writes them</h2>
        <p>Our guides are written and checked with the help of AI and published by {site.name}. We are responsible for what they say. We don&apos;t put a made-up author&apos;s name on them.</p>
        <h2>Rules for facts</h2>
        <ul>
          <li>Prices, dates, rules and product claims should come from a page we opened. Guides that use them list those pages at the end, with the date we checked.</li>
          <li>If we can&apos;t find a source, we leave the claim out or say that it isn&apos;t known.</li>
          <li>Example shops, people and figures are invented, and the guide says so.</li>
          <li>We don&apos;t claim clients, tests or results we don&apos;t have.</li>
        </ul>
        <h2>Rules for code</h2>
        <p>When a guide shows the output of a script or a query, it has to be the real output from running it. Versions change, so your result can differ a little. Tell us if it does.</p>
        <h2>Checks before a guide goes up</h2>
        <p>A script checks every guide for its length, missing parts and links that lead nowhere. The site won&apos;t build until those are fixed. It can&apos;t tell if a sentence is true, so please tell us when one is not.</p>
        <h2>We sell things too</h2>
        <p>{site.name} sells software and courses, so we gain if you hire us or join. Our guides for businesses say when a free or ready-made tool is enough. Our guides for students don&apos;t promise a job, marks or a rank.</p>
        <h2>Found a mistake?</h2>
        <p>Write to <a href={`mailto:${site.email}?subject=Mistake%20in%20a%20guide`}>{site.email}</a> with the page and the line that is wrong. A link to a better source helps. When we fix something that changes the advice, we also change the &quot;Updated&quot; date at the top of the guide.</p>
        <p>Read the <Link href="/guides/">study guides</Link>{isLive("/business-guides/") && <> or the <Link href="/business-guides/">guides for business owners</Link></>}.</p>
      </article></div></section>
    </>
  );
}
