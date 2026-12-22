import type { MetadataRoute } from "next";
import { courses, isFullLesson } from "@/lib/content";
import { articles, businessGuides, guidePath, guides } from "@/lib/guides";
import { services } from "@/lib/services";
import { openRoles } from "@/lib/internships";
import { site } from "@/site";
export const dynamic = "force-static";
// Only pages with a real edit date get lastModified: a build-time stamp on everything teaches Google to ignore it.
// Lessons are left out until they are full lessons (see LESSON_MIN_WORDS in lib/content.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => ({ url: `${site.url}${p}` });
  return [
    ...["/", "/services/", "/services/whatsapp-chatbot/clinics/", "/work/learning-portal/", "/about/", "/contact/", ...(businessGuides.length ? ["/business-guides/"] : []), "/tools/whatsapp-cost-calculator/", "/tools/project-brief/",
      "/students/", "/internships/", "/courses/", ...(guides.length ? ["/guides/"] : []), "/study-materials/", "/practice/", "/mock-tests/", "/tools/internship-readiness/", "/how-we-make-guides/", "/privacy/", "/terms/"].map(u),
    ...services.map((s) => u(`/services/${s.slug}/`)),
    ...openRoles.map((r) => u(`/internships/${r.slug}/`)),
    ...articles.map((g) => ({ ...u(guidePath(g)), lastModified: g.updated })),
    ...courses.flatMap((c) => [u(`/courses/${c.slug}/`), u(`/practice/${c.slug}/`), u(`/mock-tests/${c.mock.slug}/`), ...c.lessons.filter(isFullLesson).map((l) => u(`/study-materials/${c.slug}/${l.slug}/`))]),
  ];
}
