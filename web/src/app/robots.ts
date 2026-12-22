import type { MetadataRoute } from "next";
import { site } from "@/site";
export const dynamic = "force-static";
// Private pages carry noindex, so crawlers must be able to open them to see it. Only the API is blocked.
// Search and AI answer crawlers (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot) are all allowed.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }], sitemap: `${site.url}/sitemap.xml` };
}
