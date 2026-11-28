import type { NextConfig } from "next";
import { assetRedirects, legacyRedirects } from "./content/redirects";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  // Old .html URLs from the static site. Next keeps query strings (?utm_source=gbp) on redirects.
  async redirects() {
    return [...legacyRedirects, ...assetRedirects];
  },
  async headers() {
    // /public files aren't content-hashed: cache 7 days, then serve stale while revalidating up to 30 more.
    const publicAssetCache = { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" };
    return [
      ...["/logo-96.webp", "/logo.png", "/before-after.webp", "/og.png", "/favicon-32x32.png", "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png"].map(
        (source) => ({ source, headers: [publicAssetCache] }),
      ),
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next.js 16 requires an allow-list; every <Image> snaps to 60.
    qualities: [60],
    // No source photo is wider than 1600px.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    imageSizes: [128, 256, 384],
    minimumCacheTTL: 604800,
  },
};

export default nextConfig;
