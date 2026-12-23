import data from "@/generated/articles.json";
import index from "@/generated/article-index.json";

// Articles live in content/articles/*.json (one file each), are checked by scripts/articles.mjs and go live in
// stages (content/release.json). Students read them at /guides/, business owners at /business-guides/.
// Only import this file from server components: it holds the full text of every article.
export type Block =
  | { t: "p" | "note" | "h3"; x: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][]; caption?: string }
  | { t: "code"; x: string; lang?: string; caption?: string }
  | { t: "copy"; label: string; x: string };
export type Audience = "business" | "student";
export interface Guide {
  slug: string; audience: Audience; cluster: string; title: string; seo: string; description: string; query: string;
  course: string | null; service: string | null; topic: string | null;
  minutes: number; published: string; updated: string;
  intro: string[]; takeaways: string[]; sections: { h: string; blocks: Block[] }[]; faq: [string, string][];
  sources: { title: string; url: string }[]; related: string[];
}
export const articles = data as unknown as Guide[];
export const guides = articles.filter((a) => a.audience === "student");
export const businessGuides = articles.filter((a) => a.audience === "business");
export const guidePath = (g: { slug: string; audience: string }) => `/${g.audience === "business" ? "business-guides" : "guides"}/${g.slug}/`;
export const getGuide = (slug: string, audience: Audience = "student") => articles.find((g) => g.slug === slug && g.audience === audience);
/** Address of the one plain page built for a side that has no live articles. */
export const NO_GUIDE = "not-here-yet";
export const guidesFor = (course: string) => guides.filter((g) => g.course === course);
export const guidesForService = (service: string) => businessGuides.filter((g) => g.service === service);

const hidden = new Set((index as { slug: string; audience: string; released: boolean }[]).filter((a) => !a.released).map(guidePath));
if (!businessGuides.length) hidden.add("/business-guides/");
if (!guides.length) hidden.add("/guides/");
/** False for an article that is not live yet, and for a guides page with nothing to list, so links to them show as plain words. */
export const isLive = (href: string) => !hidden.has(href.split(/[?#]/)[0]!);

/** Groups in the order their first article appears. */
export function byCluster(list: Guide[]): [string, Guide[]][] {
  const m = new Map<string, Guide[]>();
  for (const g of list) m.set(g.cluster, [...(m.get(g.cluster) ?? []), g]);
  return [...m];
}

/** Hand-picked first, then the same group, then the next ones round the list, so every article gets links pointing to it. */
export function relatedTo(g: Guide, n = 3): Guide[] {
  const list = g.audience === "business" ? businessGuides : guides;
  const at = list.indexOf(g);
  const ring = [...list.slice(at + 1), ...list.slice(0, at)];
  const picked = g.related.map((s) => articles.find((a) => a.slug === s)).filter((a): a is Guide => !!a && a !== g);
  return [...new Set([...ring.slice(0, 1), ...picked, ...ring.filter((a) => a.cluster === g.cluster), ...ring])].slice(0, n);
}
