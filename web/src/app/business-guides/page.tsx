import { PageHead } from "@/components/PageHead";
import { GuideIndex } from "@/components/Article";
import { NoGuidesLinks } from "@/components/NoGuides";
import { Contact } from "@/components/Contact";
import { JsonLd } from "@/components/Text";
import { businessGuides, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";
import { site } from "@/site";

export const metadata = pageMeta({
  title: "Software and AI Guides for Business Owners",
  description: "Plain guides for Indian business owners on software costs, WhatsApp, Tally, vendors and AI, with sources and advice on when not to hire us.",
  path: "/business-guides/", noindex: !businessGuides.length, // nothing to list yet
});
export default function BusinessGuides() {
  return (
    <>
      <PageHead title="Software and AI guides for business owners" sub="What things cost, what to buy ready-made and what to ask before you pay anyone. We sell custom software, and we say so when you don't need it." crumbs={[["Business guides", "/business-guides/"]]} />
      {businessGuides.length ? <GuideIndex list={businessGuides} /> : <section className="page"><div className="w"><NoGuidesLinks business /></div></section>}
      <Contact variant="business" heading="Didn't find your problem?" lead="Describe it in a line and we'll tell you how we would approach it." />
      {businessGuides.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Business guides", itemListElement: businessGuides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}${guidePath(g)}`, name: g.title })) }} />}
    </>
  );
}
