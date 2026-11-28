import type { MetadataRoute } from "next";
import { site } from "@/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/thank-you", "/roof-health-report", "/api/"] }],
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
