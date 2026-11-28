/**
 * Best-effort in-memory rate limit, per IP.
 *
 * On Vercel each serverless instance has its own memory, so this slows down
 * a single spammer but is not a hard guarantee. If spam gets through, swap
 * this for @upstash/ratelimit + Upstash Redis (free tier) — same function
 * signature, see CLAUDE.md.
 */
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_HITS = 5;
const hits = new Map<string, number[]>();

export function rateLimit(key: string): { ok: boolean } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(key, recent);
    return { ok: false };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return { ok: true };
}
