import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { articles, getGuide, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => articles.filter((g) => g.audience === "business").map((g) => ({ slug: g.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getGuide((await params).slug, "business");
  return g ? pageMeta({ title: g.seo, description: g.description, path: guidePath(g), article: { published: g.published, modified: g.updated } }) : {};
}
export default async function Page({ params }: P) {
  const g = getGuide((await params).slug, "business");
  if (!g) notFound();
  return <Article g={g} />;
}
