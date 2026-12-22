import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { NoGuides } from "@/components/NoGuides";
import { NO_GUIDE, businessGuides, getGuide, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => (businessGuides.length ? businessGuides.map((g) => ({ slug: g.slug })) : [{ slug: NO_GUIDE }]);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug, "business");
  return g ? pageMeta({ title: g.seo, description: g.description, path: guidePath(g), article: { published: g.published, modified: g.updated } })
    : pageMeta({ title: "No guides here yet", description: "These guides are being checked and are not live yet. The free tools and pages on this site are open now.", path: `/business-guides/${NO_GUIDE}/`, noindex: true });
}
export default async function Page({ params }: P) {
  const { slug } = await params, g = getGuide(slug, "business");
  if (!g && slug === NO_GUIDE) return <NoGuides business />;
  if (!g) notFound();
  return <Article g={g} />;
}
