"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { OfferBlock } from "@/content/types";
import { cta, earliestDate } from "@/content/launch";
import { submitLead } from "./submitLead";

type Props = {
  variant: "inspection" | "notify" | "quick";
  /** Service slug, for notify forms. */
  interest?: string;
  /** Page path, so the lead says where it came from. */
  source: string;
  /** Qualifier select: shown on quick forms, and on notify forms when given. */
  heroField?: OfferBlock["heroField"];
};

const ROOF_TYPES = ["Asphalt Shingles", "3-Tab Shingles", "Architectural Shingles", "Metal", "Low-slope / Flat", "Other / Not Sure"];
const ROOF_AGES = ["Under 5 years", "5–10 years", "10–15 years", "15–20 years", "20+ years", "Not sure"];
const TIMES = ["Any time", "Morning (7am–12pm)", "Afternoon (12pm–4pm)", "Late afternoon (4pm–6pm)"];

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function LeadForm({ variant, interest, source, heroField }: Props) {
  const router = useRouter();
  const startedAt = useRef(0);
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Fill-time check: the clock starts when the form mounts (autofill fires input events instantly).
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return; // double taps send one lead
    sending.current = true;
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(
      [...new FormData(e.currentTarget).entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]),
    );
    const result = await submitLead(fields, startedAt.current || Date.now() - 60_000);
    if (result.ok) {
      router.push(`/thank-you?form=${variant}`);
      return;
    }
    sending.current = false;
    setBusy(false);
    setError(result.error ?? "");
  }

  const notify = variant === "notify";
  const quick = variant === "quick";
  const full = variant === "inspection";
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate={false}>
      <input type="hidden" name="form" value={variant} />
      <input type="hidden" name="source" value={source} />
      {interest && <input type="hidden" name="interest" value={interest} />}
      <div className="hidden" aria-hidden="true">
        <label>
          Leave blank <input name="rf_trap" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">First name *</span>
          <input className="field" name="firstName" required autoComplete="given-name" />
        </label>
        {full && (
          <label>
            <span className="field-label">Last name *</span>
            <input className="field" name="lastName" required autoComplete="family-name" />
          </label>
        )}
        <label>
          <span className="field-label">Phone *</span>
          <input className="field" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="(775) 000-0000" />
        </label>
        {!quick && (
          <label>
            <span className="field-label">Email</span>
            <input className="field" name="email" type="email" autoComplete="email" />
          </label>
        )}
      </div>

      {heroField && !full && (
        <label>
          <span className="field-label">{heroField.label}</span>
          <select className="field" name={heroField.name} defaultValue="">
            <option value="">Select…</option>
            {heroField.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      )}

      {full && (
        <>
          <label>
            <span className="field-label">Property address *</span>
            <input className="field" name="address" required autoComplete="street-address" placeholder="123 Main St, Reno, NV 89501" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="field-label">Roof type</span>
              <select className="field" name="roofType" defaultValue="">
                <option value="">Select type…</option>
                {ROOF_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="field-label">Approximate roof age</span>
              <select className="field" name="roofAge" defaultValue="">
                <option value="">Select age…</option>
                {ROOF_AGES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="field-label">{cta.dateLabel} *</span>
              <input className="field" name="preferredDate" type="date" required min={earliestDate(today())} />
            </label>
            <label>
              <span className="field-label">Preferred time</span>
              <select className="field" name="preferredTime" defaultValue="Any time">
                {TIMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            <span className="field-label">Anything we should know?</span>
            <textarea className="field" name="notes" rows={3} maxLength={2000} />
          </label>
        </>
      )}

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={busy} aria-busy={busy}>
        {busy ? "Sending…" : notify ? "Join the waitlist" : quick ? cta.quickSubmit : cta.fullSubmit}
      </button>
      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
          {error}{" "}
          <a href="tel:+17753031672" className="font-semibold underline">
            Call (775) 303-1672
          </a>
        </p>
      )}
      <p className="text-sm text-muted">No spam. No sales pressure.</p>
    </form>
  );
}
