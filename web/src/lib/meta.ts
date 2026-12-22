import type { Metadata } from "next";
import { site, ogImage } from "@/site";

// One place for page metadata, so every indexable page gets a canonical, a share image and matching Open Graph text.
// `title` stays at 51 characters or fewer (the layout adds " | Anzeyl"); `description` between 70 and 155.
export function pageMeta({ title, description, path, absolute, article, noindex }: {
  title: string; description: string; path: string; absolute?: boolean;
  article?: { published: string; modified: string }; noindex?: boolean;
}): Metadata {
  const common = { siteName: site.name, locale: "en_IN", url: path, title, description, images: [ogImage] };
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: article ? { type: "article", ...common, publishedTime: article.published, modifiedTime: article.modified } : { type: "website", ...common },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
