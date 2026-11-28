/** Client helper shared by LeadForm and RoofAgeQuiz: posts to /api/quote. */
export type SubmitResult = { ok: boolean; error?: string };

const FALLBACK = "We couldn't send your request. Please call or text (775) 303-1672.";

export async function submitLead(fields: Record<string, string>, startedAt: number): Promise<SubmitResult> {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  body.set("elapsed", String(Date.now() - startedAt));
  try {
    const res = await fetch("/api/quote", { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as SubmitResult;
    if (res.ok && data.ok) return { ok: true };
    return { ok: false, error: data.error || FALLBACK };
  } catch {
    return { ok: false, error: FALLBACK };
  }
}
