import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicePage } from "@/components/ServicePage";
import { getService, services } from "@/lib/services";
import { pageMeta } from "@/lib/meta";
import { content } from "../_content";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = getService((await params).slug);
  return s ? pageMeta({ title: s.seo, description: s.description, path: `/services/${s.slug}/` }) : {};
}
export default async function Page({ params }: P) {
  const s = getService((await params).slug), c = s && content[s.slug];
  if (!s || !c) notFound();
  const path = `/services/${s.slug}/`;
  return <ServicePage c={c} h1={s.h1} name={s.name} path={path} area={s.area} topic={s.topic} description={s.description} crumbs={[["Services", "/services/"], [s.name, path]]} />;
}
