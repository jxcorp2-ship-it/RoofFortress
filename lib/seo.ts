import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Build per-page metadata: unique title + description, canonical URL,
 * Open Graph and Twitter tags. Every page.tsx should export
 * `metadata = pageMetadata({...})` or return it from generateMetadata.
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  image,
  article,
  feed,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Share image; defaults to the logo card /og.png. */
  image?: { src: string; width: number; height: number; alt: string };
  /** Guides: Open Graph type "article" with dates and author. */
  article?: { published: string; updated: string; section: string; author: string };
  /** RSS feed advertised in <head>. */
  feed?: { title: string; href: string };
}): Metadata {
  const img = image ?? { src: "/og.png", width: 1200, height: 630, alt: `${site.name} logo` };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path, ...(feed && { types: { "application/rss+xml": [{ url: feed.href, title: feed.title }] } }) },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: "en_US",
      images: [{ url: img.src, width: img.width, height: img.height, alt: img.alt }],
      ...(article
        ? { type: "article", publishedTime: article.published, modifiedTime: article.updated, section: article.section, authors: [article.author] }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [img.src],
    },
  };
}
