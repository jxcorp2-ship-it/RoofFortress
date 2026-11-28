import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
