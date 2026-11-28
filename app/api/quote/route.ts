/**
 * Lead form handler. Every form on the site posts here (multipart FormData).
 * 1. Spam checks: per-IP rate limit, honeypot field `website`, minimum fill time.
 * 2. parseLead() validates. 3. deliverLead() emails the owner (or saves to .tmp/leads in dev).
 * Never answers 200 unless the lead was delivered (bots excepted, they get a quiet 200).
 */
import { site } from "@/content/site";
import { deliverLead, parseLead } from "@/lib/leads";
import { rateLimit } from "@/lib/rate-limit";

const MIN_FILL_MS = 3000;
const CALL = `Please call or text ${site.phoneDisplay}.`;

function json(body: { ok: boolean; error?: string }, status: number) {
  return Response.json(body, { status });
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!rateLimit(ip).ok) return json({ ok: false, error: `Too many requests. ${CALL}` }, 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ ok: false, error: `Something went wrong sending the form. ${CALL}` }, 400);
  }

  const elapsed = Number(form.get("elapsed"));
  if (form.get("website") || (Number.isFinite(elapsed) && elapsed > 0 && elapsed < MIN_FILL_MS)) {
    return json({ ok: true }, 200);
  }

  const parsed = parseLead(form);
  if (!parsed.ok) return json({ ok: false, error: `${parsed.error} Or ${CALL.toLowerCase()}` }, 400);

  const delivered = await deliverLead(parsed.lead);
  if (!delivered.ok) {
    const msg = delivered.status === 503 ? `The form isn't set up yet. ${CALL}` : `We couldn't send your request. ${CALL}`;
    return json({ ok: false, error: msg }, delivered.status);
  }
  return json({ ok: true }, 200);
}
