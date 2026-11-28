/** Old static-site URLs (rooffortress.com/*.html) → new pages. All 308 permanent, query strings kept. */
export type Redirect = { source: string; destination: string; permanent: true };

const map: Record<string, string> = {
  "/index.html": "/",
  "/services.html": "/services",
  "/service-rejuvenation.html": "/services/roof-rejuvenation",
  "/service-inspection.html": "/services/roof-inspection",
  "/service-maintenance.html": "/services/roof-maintenance-plans",
  // Services the owner dropped (2026-11-27).
  "/service-leak-repair.html": "/services/roof-inspection",
  "/service-algae-removal.html": "/services/roof-rejuvenation",
  "/blog-roof-maxx-reno.html": "/blog/roof-maxx-reno",
  "/blog-roof-replacement-cost-reno.html": "/blog/roof-replacement-cost-reno",
  "/blog-lake-tahoe-truckee-roofing.html": "/blog/lake-tahoe-truckee-roofing",
  "/blog-replace-or-rejuvenate-reno.html": "/blog/replace-or-rejuvenate-reno",
  "/roof-health-report.html": "/roof-health-report",
  "/privacy-policy.html": "/privacy",
  "/terms-of-service.html": "/terms",
};

export const legacyRedirects: Redirect[] = Object.entries(map).map(([source, destination]) => ({ source, destination, permanent: true }));

/** Old image URLs (linked from the old schema and share cards). */
export const assetRedirects: Redirect[] = [
  { source: "/Brand_assets/logo.png", destination: "/logo.png", permanent: true },
  { source: "/Brand_assets/favicon-32x32.png", destination: "/favicon-32x32.png", permanent: true },
  { source: "/Brand_assets/before-after.jpg", destination: "/before-after.webp", permanent: true },
];
