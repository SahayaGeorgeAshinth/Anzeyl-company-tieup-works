import { PageHead } from "@/components/PageHead";
import { GuideIndex } from "@/components/Article";
import { JsonLd } from "@/components/Text";
import { guides, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";
import { site } from "@/site";

export const metadata = pageMeta({
  title: "Free Study Guides: AI, Coding, Jobs, Internships",
  description: "Free guides for students in India: use AI well, learn coding and data, prepare for placements and spot fake internships. No sign-up needed.",
  path: "/guides/",
});
export default function Guides() {
  return (
    <>
      <PageHead title="Free study guides" sub="Plain-English guides to AI, coding, data, placements and internships. Free to read, with no sign-up." crumbs={[["Study guides", "/guides/"]]} />
      <GuideIndex list={guides} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Free study guides", itemListElement: guides.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}${guidePath(g)}`, name: g.title })) }} />
    </>
  );
}
