/**
 * Lead form handler. Every form on the site posts here (multipart FormData).
 * 1. Spam checks: per-IP rate limit and honeypot `rf_trap` (dropped). Submits under 3s are delivered flagged [SUSPECT].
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

  // Honeypot filled = bot: quiet 200, nothing sent.
  if (form.get("rf_trap")) return json({ ok: true }, 200);

  const parsed = parseLead(form);
  if (!parsed.ok) return json({ ok: false, error: `${parsed.error} Or ${CALL.toLowerCase()}` }, 400);

  // Too fast is usually autofill, sometimes a bot. Never drop it: deliver it flagged [SUSPECT].
  const elapsed = Number(form.get("elapsed"));
  if (Number.isFinite(elapsed) && elapsed > 0 && elapsed < MIN_FILL_MS) parsed.lead.suspect = true;

  const delivered = await deliverLead(parsed.lead);
  if (!delivered.ok) {
    const msg = delivered.status === 503 ? `The form isn't set up yet. ${CALL}` : `We couldn't send your request. ${CALL}`;
    return json({ ok: false, error: msg }, delivered.status);
  }
  return json({ ok: true }, 200);
}
