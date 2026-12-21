import type { MetadataRoute } from "next";
import { courses } from "@/lib/content";
import { guides } from "@/lib/guides";
import { site } from "@/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, priority = 0.6) => ({ url: `${site.url}${p}`, lastModified: new Date(), priority });
  return [
    u("/", 1), u("/students/", 0.9), u("/courses/", 0.9), u("/contact/", 0.8), u("/study-materials/"), u("/guides/", 0.8), ...guides.map((g) => ({ ...u(`/guides/${g.slug}/`, 0.7), lastModified: new Date(`${g.updated}T00:00:00Z`) })), u("/practice/"), u("/mock-tests/"), u("/signup/", 0.4), u("/privacy/", 0.2), u("/terms/", 0.2),
    ...courses.flatMap((c) => [u(`/courses/${c.slug}/`, 0.8), u(`/practice/${c.slug}/`, 0.5), u(`/mock-tests/${c.mock.slug}/`, 0.5), ...c.lessons.map((l) => u(`/study-materials/${c.slug}/${l.slug}/`, 0.5))]),
  ];
}
