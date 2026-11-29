"use client";

/**
 * Interactive metal-roof screw-down quote (spec 2026-11-28-screw-down-quote-tool-design.md).
 * Rates come from content/screwDownPricing.ts; the math is lib/screwDownQuote.ts.
 * While the service is coming soon the CTA is a waitlist, never a booking.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PRICING_CONFIG as CFG } from "@/content/screwDownPricing";
import { cta as launchCta } from "@/content/launch";
import type { ServiceStatus } from "@/content/types";
import {
  areaFromSquares,
  clampArea,
  formatUSD,
  parseArea,
  parseSquares,
  quote,
  squaresFromArea,
  type QuoteInput,
} from "@/lib/screwDownQuote";
import { submitLead } from "./submitLead";
import { RadioCards, Stepper } from "./ScrewDownControls";

const SOURCE = "/services/metal-roof-screw-down#quote";
const { addOns: ADD } = CFG;

type Props = {
  status: ServiceStatus;
  /** guaranteeLine() for the service ("When we launch: ..." while coming soon). */
  guarantee?: string | null;
};

export function ScrewDownQuote({ status, guarantee }: Props) {
  const soon = status === "coming-soon";
  const router = useRouter();
  const startedAt = useRef(0);
  const sending = useRef(false);

  const [area, setArea] = useState<number>(CFG.area.default);
  const [areaText, setAreaText] = useState(String(CFG.area.default));
  const [sqText, setSqText] = useState(String(squaresFromArea(CFG.area.default)));
  const [pitch, setPitch] = useState<QuoteInput["pitch"]>("low");
  const [height, setHeight] = useState<QuoteInput["height"]>("one");
  const [fastener, setFastener] = useState<QuoteInput["fastener"]>("standard");
  const [boots, setBoots] = useState(0);
  const [ridge, setRidge] = useState(false);
  const [stitch, setStitch] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Fill-time check starts on mount, as in LeadForm.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const q = quote({ area, pitch, height, fastener, boots, ridge, stitch });

  /** Commit an area everywhere (slider, sq ft, squares). */
  function commit(a: number) {
    setArea(a);
    setAreaText(String(a));
    setSqText(String(squaresFromArea(a)));
  }
  function typedArea(v: string) {
    setAreaText(v);
    const n = Number(v);
    if (v.trim() && Number.isFinite(n)) {
      const a = clampArea(n);
      setArea(a);
      setSqText(String(squaresFromArea(a)));
    }
  }
  function typedSquares(v: string) {
    setSqText(v);
    // Sync sq ft only while the typed value is in range; blur clamps the rest.
    const a = areaFromSquares(Number(v));
    if (v.trim() && Number.isFinite(a) && a >= CFG.area.min && a <= CFG.area.max) {
      setArea(a);
      setAreaText(String(a));
    }
  }

  const estimate: Record<string, string> = {
    area: String(area),
    squares: String(squaresFromArea(area)),
    pitch: CFG.pitch[pitch].label,
    height: CFG.height[height].label,
    fastener: CFG.fastener[fastener].label,
    boots: String(boots),
    ridge: ridge ? "yes" : "no",
    stitch: stitch ? "yes" : "no",
    screws: String(q.screws),
    low: String(q.low),
    high: String(q.high),
    perSqFt: q.perSqFt.toFixed(2),
    minimumApplied: q.minimumApplied ? "yes" : "no",
  };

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
      router.push("/thank-you?form=estimate");
      return;
    }
    sending.current = false;
    setBusy(false);
    setError(result.error ?? "");
  }

  const cta = soon ? "Save this estimate & join the waitlist" : launchCta.quoteLive;
  const breakdown: [string, number][] = [
    ["Base re-screw labor & fasteners", q.baseLabor],
    ["Pitch / height access adjustment", q.access],
    ...(q.mobilization > 0 ? [["Equipment mobilization", q.mobilization] as [string, number]] : []),
    ["Add-ons", q.addOns],
    ...(q.minimumApplied ? [["Minimum job adjustment", q.total - q.subtotal] as [string, number]] : []),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="card grid gap-7 p-6">
        <div>
          <label htmlFor="sd-area-range" className="field-label">
            Roof area
          </label>
          <input
            id="sd-area-range"
            type="range"
            min={CFG.area.min}
            max={CFG.area.max}
            step={50}
            value={area}
            aria-valuetext={`${area.toLocaleString()} square feet`}
            onChange={(e) => commit(Number(e.target.value))}
            className="w-full accent-brand-dark"
          />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label>
              <span className="field-label">Square feet</span>
              <input
                className="field"
                type="number"
                inputMode="numeric"
                min={CFG.area.min}
                max={CFG.area.max}
                value={areaText}
                onChange={(e) => typedArea(e.target.value)}
                onBlur={() => commit(parseArea(areaText))}
              />
            </label>
            <label>
              <span className="field-label">Roofing squares</span>
              <input
                className="field"
                type="number"
                inputMode="decimal"
                step={0.1}
                min={CFG.area.min / 100}
                max={CFG.area.max / 100}
                value={sqText}
                onChange={(e) => typedSquares(e.target.value)}
                onBlur={() => commit(parseSquares(sqText))}
              />
            </label>
          </div>
          <p className="mt-2 text-sm text-muted">
            ≈ {q.screws.toLocaleString("en-US")} screws (boxes of {CFG.screwBox}). 1 square = 100 sq ft.
          </p>
        </div>

        <RadioCards legend="Roof pitch" name="sd-pitch" options={CFG.pitch} value={pitch} onChange={setPitch} />
        <RadioCards
          legend="Building height"
          name="sd-height"
          options={CFG.height}
          value={height}
          onChange={setHeight}
          extra={(k) => (CFG.height[k].fee > 0 ? `+${formatUSD(CFG.height[k].fee)} equipment mobilization` : null)}
        />
        <RadioCards
          legend="Fastener type"
          name="sd-fastener"
          options={CFG.fastener}
          value={fastener}
          onChange={setFastener}
          extra={(k) => (CFG.fastener[k].adder > 0 ? `+$${CFG.fastener[k].adder.toFixed(2)} per sq ft` : null)}
        />

        <fieldset className="grid gap-4">
          <legend className="field-label">Add-ons</legend>
          <Stepper
            label="Pipe boots / vent collars"
            value={boots}
            min={0}
            max={ADD.bootMax}
            onChange={setBoots}
            note={`${formatUSD(ADD.bootEach)} each`}
          />
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={ridge} onChange={(e) => setRidge(e.target.checked)} className="h-5 w-5 accent-brand-dark" />
            <span>
              Ridge cap reseal & closure strips <span className="text-muted">({formatUSD(ADD.ridge)})</span>
            </span>
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={stitch} onChange={(e) => setStitch(e.target.checked)} className="h-5 w-5 accent-brand-dark" />
            <span>
              Panel seam stitching <span className="text-muted">({formatUSD(ADD.stitch)})</span>
            </span>
          </label>
        </fieldset>
      </div>

      <div className="card p-6 lg:sticky lg:top-24">
        <p className="eyebrow">Your estimate</p>
        <div aria-live="polite">
          <p className="mt-1 text-3xl font-extrabold text-navy sm:text-4xl">
            {formatUSD(q.low)} – {formatUSD(q.high)}
          </p>
          <p className="mt-1 text-muted">≈ ${q.perSqFt.toFixed(2)} per sq ft</p>
          {q.minimumApplied && <p className="mt-2 text-sm font-semibold text-earth">{CFG.minimumNote}</p>}
        </div>
        {guarantee && <p className="mt-3 font-semibold text-brand-dark">✓ {guarantee}</p>}
        {CFG.comparisonBadge && (
          <p className="mt-3 inline-block rounded-md bg-earth-tint px-3 py-1.5 text-sm font-semibold text-earth">
            {CFG.comparisonBadge}
          </p>
        )}

        <ul className="mt-4 grid gap-1 text-sm text-navy">
          {CFG.included.map((i) => (
            <li key={i}>✓ {i}</li>
          ))}
        </ul>

        <button
          type="button"
          className="mt-4 text-sm font-semibold text-brand-dark underline"
          aria-expanded={showBreakdown}
          aria-controls="sd-breakdown"
          onClick={() => setShowBreakdown((v) => !v)}
        >
          {showBreakdown ? "Hide breakdown" : "Show breakdown"}
        </button>
        <dl id="sd-breakdown" hidden={!showBreakdown} className="mt-2 grid gap-1 text-sm">
          {breakdown.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-1">
              <dt className="text-muted">{k}</dt>
              <dd className="font-semibold text-navy">{formatUSD(v)}</dd>
            </div>
          ))}
        </dl>

        {!formOpen ? (
          <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => setFormOpen(true)}>
            {cta}
          </button>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 grid gap-3">
            <input type="hidden" name="form" value="estimate" />
            <input type="hidden" name="interest" value="metal-roof-screw-down" />
            <input type="hidden" name="source" value={SOURCE} />
            {Object.entries(estimate).map(([k, v]) => (
              <input key={k} type="hidden" name={`estimate.${k}`} value={v} />
            ))}
            <div className="hidden" aria-hidden="true">
              <label>
                Leave blank <input name="rf_trap" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <label>
              <span className="field-label">First name *</span>
              <input className="field" name="firstName" required autoComplete="given-name" />
            </label>
            <label>
              <span className="field-label">Phone *</span>
              <input className="field" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="(775) 000-0000" />
            </label>
            <label>
              <span className="field-label">Email</span>
              <input className="field" name="email" type="email" autoComplete="email" />
            </label>
            <label>
              <span className="field-label">Nevada zip *</span>
              <input
                className="field"
                name="zip"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="89[0-9]{3}"
                maxLength={5}
                title="A Nevada zip code (89xxx)"
              />
            </label>
            <button type="submit" className="btn btn-primary w-full" disabled={busy} aria-busy={busy}>
              {busy ? "Sending…" : cta}
            </button>
            {error && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
                {error}{" "}
                <a href="tel:+17753031672" className="font-semibold underline">
                  Call (775) 303-1672
                </a>
              </p>
            )}
            <p className="text-sm text-muted">
              {soon ? "Not booking yet. We'll text you when dates open." : "No spam. No sales pressure."}
            </p>
          </form>
        )}
        <p className="mt-4 text-xs text-muted">Estimate only. The final price is confirmed after we see the roof.</p>
      </div>
    </div>
  );
}
