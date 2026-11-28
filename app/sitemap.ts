import type { MetadataRoute } from "next";
import { liveServices, posts, site } from "@/content";
import { legal } from "@/content/legalDates";

// Real per-page dates. Bump PAGE_UPDATED only when that page's content changes.
const PAGE_UPDATED = { home: "2026-11-27", services: "2026-11-27", blog: "2026-11-27" };

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string) => new URL(path, site.url).toString();
  return [
    { url: u("/"), lastModified: PAGE_UPDATED.home },
    { url: u("/services"), lastModified: PAGE_UPDATED.services },
    ...liveServices().map((s) => ({ url: u(`/services/${s.slug}`), lastModified: s.updated })),
    { url: u("/blog"), lastModified: PAGE_UPDATED.blog },
    ...posts.map((p) => ({ url: u(`/blog/${p.slug}`), lastModified: p.updated })),
    { url: u("/privacy"), lastModified: legal.privacy },
    { url: u("/terms"), lastModified: legal.terms },
  ];
}
