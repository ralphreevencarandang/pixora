import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const PUBLIC_PAGES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/booth", changeFrequency: "monthly", priority: 0.9 },
  { path: "/edit", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  return PUBLIC_PAGES.map((page) => ({
    url: page.path === "/" ? `${siteUrl}/` : `${siteUrl}${page.path}`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
