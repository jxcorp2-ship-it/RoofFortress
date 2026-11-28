import { renderReport } from "@/lib/report";

// Internal inspector tool: built once at deploy, not linked, not indexed.
export const dynamic = "force-static";

export function GET() {
  return new Response(renderReport(process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY), {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" },
  });
}
