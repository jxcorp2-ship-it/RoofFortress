"use client";

/**
 * Metal Roof Screw-Down Cost Estimator (brief 2026-11-28).
 * Prices live in PRICING at the top of lib/screwDownEstimate.ts; the math is calculateEstimate().
 * "Get My Exact Quote" opens the estimate lead form with every input attached.
 * While the service is coming soon the lead is a waitlist sign-up (see /thank-you?form=estimate).
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import { PRICING, SLIDER, calculateEstimate, estimateBarPct, formatSqFt, formatUSD, parseSqFt } from "@/lib/screwDownEstimate";
import { submitLead } from "./submitLead";

const SOURCE = "/services/metal-roof-screw-down#quote";

type Choice = { value: string; label: string };
const PITCH: Choice[] = [
  { value: "standard", label: "Standard pitch" },
  { value: "steep", label: "Steep pitch (+15%)" },
];
const HEIGHT: Choice[] = [
  { value: "single", label: "Single story" },
  { value: "multi", label: "Multi-story (+10%)" },
];

function Segmented({ name, legend, options, value, onChange }: { name: string; legend: string; options: Choice[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-12 cursor-pointer items-center justify-center rounded-md border-2 px-3 text-center text-sm font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-dark ${
              value === o.value ? "border-brand bg-brand-tint text-navy" : "border-line text-ink hover:border-brand"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Tile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-xl xl:text-2xl">{children}</p>
    </div>
  );
}

/** Keeps "$2.25" or "$3,623" on one line; the range may wrap between the two amounts. */
const Nowrap = ({ children }: { children: React.ReactNode }) => <span className="whitespace-nowrap">{children}</span>;

export function ScrewDownEstimator() {
  const router = useRouter();
  const startedAt = useRef(0);
  const sending = useRef(false);
  const [sqFt, setSqFt] = useState(SLIDER.default);
  const [sqFtText, setSqFtText] = useState(SLIDER.default.toLocaleString("en-US"));
  const [pitch, setPitch] = useState("standard");
  const [height, setHeight] = useState("single");
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Spam fill-time check starts on mount, as in LeadForm.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const e = calculateEstimate({ sqFt, steep: pitch === "steep", multiStory: height === "multi" }, PRICING);
  const bar = estimateBarPct(e.estimate);

  const estimateFields: Record<string, string> = {
    "estimate.sqFt": String(sqFt),
    "estimate.squares": e.squares.toFixed(1),
    "estimate.pitch": pitch,
    "estimate.height": height,
    "estimate.rate": e.rate.toFixed(2),
    "estimate.estimate": String(e.estimate),
    "estimate.low": String(e.low),
    "estimate.high": String(e.high),
    "estimate.minimumApplied": String(e.minimumApplied),
  };

  function setFromSlider(n: number) {
    setSqFt(n);
    setSqFtText(n.toLocaleString("en-US"));
  }

  function openForm() {
    track("screwdown_estimate_cta", { sqFt, pitch, height, low: e.low, high: e.high, estimate: e.estimate });
    setFormOpen(true);
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    const f = new FormData(ev.currentTarget);
    const get = (k: string) => (typeof f.get(k) === "string" ? (f.get(k) as string) : "");
    const r = await submitLead(
      {
        form: "estimate",
        interest: "metal-roof-screw-down",
        source: SOURCE,
        firstName: get("firstName"),
        phone: get("phone"),
        email: get("email"),
        zip: get("zip"),
        rf_trap: get("rf_trap"),
        ...estimateFields,
      },
      // Set on mount (useEffect above), always before the form can be submitted.
      startedAt.current,
    );
    if (r.ok) {
      router.push("/thank-you?form=estimate");
      return;
    }
    sending.current = false;
    setBusy(false);
    setError(r.error ?? "");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div className="grid content-start gap-6">
        <div>
          <label htmlFor="sd-sqft" className="field-label">
            Roof size
          </label>
          <input
            type="range"
            min={SLIDER.min}
            max={SLIDER.max}
            step={SLIDER.step}
            value={sqFt}
            onChange={(ev) => setFromSlider(Number(ev.target.value))}
            aria-label="Roof size in square feet"
            aria-valuetext={`${sqFt.toLocaleString("en-US")} square feet`}
            className="h-11 w-full cursor-pointer accent-brand-dark"
          />
          <div className="mt-2 flex items-center gap-3">
            <input
              id="sd-sqft"
              inputMode="numeric"
              className="field w-32"
              value={sqFtText}
              onChange={(ev) => {
                setSqFtText(ev.target.value);
                const n = Number(ev.target.value.replace(/,/g, ""));
                if (ev.target.value.trim() && Number.isFinite(n) && n >= SLIDER.min && n <= SLIDER.max) setSqFt(n);
              }}
              onBlur={() => setFromSlider(parseSqFt(sqFtText))}
            />
            <span className="text-muted">{formatSqFt(sqFt)}</span>
          </div>
        </div>
        <Segmented name="sd-pitch" legend="Roof pitch" options={PITCH} value={pitch} onChange={setPitch} />
        <Segmented name="sd-height" legend="Building height" options={HEIGHT} value={height} onChange={setHeight} />
      </div>

      <div className="card self-start p-5 sm:p-6 lg:sticky lg:top-24">
        <div aria-live="polite" className="grid gap-3 sm:grid-cols-3">
          <Tile label="Your rate">
            <Nowrap>${e.rate.toFixed(2)}</Nowrap> <span className="text-base font-semibold text-muted">/sq ft</span>
          </Tile>
          <Tile label="Roof size">
            <Nowrap>{e.squares.toFixed(1)}</Nowrap> <span className="text-base font-semibold text-muted">squares</span>
          </Tile>
          <Tile label="Estimated total">
            <Nowrap>{formatUSD(e.low)} –</Nowrap> <Nowrap>{formatUSD(e.high)}</Nowrap>
          </Tile>
        </div>
        <div className="mt-5" aria-hidden="true">
          <div className="h-2.5 overflow-hidden rounded-full bg-line">
            <div className="h-full origin-left rounded-full bg-brand transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${Math.max(bar, 2) / 100})` }} />
          </div>
          <div className="mt-1 flex justify-between text-xs text-muted">
            <span>Smaller, simpler roofs</span>
            <span>Larger, steeper roofs</span>
          </div>
        </div>
        {e.minimumApplied && <p className="mt-3 text-sm text-earth">Minimum service charge applies.</p>}

        {!formOpen ? (
          <button type="button" onClick={openForm} className="btn btn-primary mt-6 w-full">
            Get My Exact Quote
          </button>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 grid gap-3">
            <div className="hidden" aria-hidden="true">
              <label>
                Leave blank <input name="rf_trap" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="field-label">First name *</span>
                <input className="field" name="firstName" required autoComplete="given-name" />
              </label>
              <label>
                <span className="field-label">Phone *</span>
                <input className="field" name="phone" type="tel" required autoComplete="tel" inputMode="tel" />
              </label>
              <label>
                <span className="field-label">Email</span>
                <input className="field" name="email" type="email" autoComplete="email" />
              </label>
              <label>
                <span className="field-label">Zip code *</span>
                <input className="field" name="zip" required inputMode="numeric" pattern="89[0-9]{3}" title="Nevada zip code (89xxx)" autoComplete="postal-code" />
              </label>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={busy} aria-busy={busy}>
              {busy ? "Sending…" : "Send my estimate"}
            </button>
            {error && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                {error}{" "}
                <a href="tel:+17753031672" className="font-semibold underline">
                  Call (775) 303-1672
                </a>
              </p>
            )}
          </form>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Estimate only. Final price confirmed after on-site inspection. Includes labor and replacement fasteners; excludes panel replacement, flashing repair, and sealant work.
        </p>
      </div>
    </div>
  );
}
