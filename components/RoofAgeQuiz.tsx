"use client";

import { useEffect, useRef, useState } from "react";
import { cta } from "@/content/launch";
import { submitLead } from "./submitLead";

type Option = { value: string; label: string; hint: string; best?: boolean };
type Step = { key: "roofAge" | "material" | "pitch" | "issues"; title: string; hint: string; multi?: boolean; options: Option[] };

const STEPS: Step[] = [
  {
    key: "roofAge",
    title: "How old is your current roof?",
    hint: "The sweet spot is 10–22 years, but let's check your specific roof.",
    options: [
      { value: "0-5", label: "0–5 years", hint: "Relatively new, maybe still under warranty" },
      { value: "5-10", label: "5–10 years", hint: "Good candidate for rejuvenation" },
      { value: "10-22", label: "10–22 years", hint: "Ideal range: most homeowners save the most here", best: true },
      { value: "22+", label: "22+ years", hint: "May still qualify, let's check" },
    ],
  },
  {
    key: "material",
    title: "What type of roof do you have?",
    hint: "Choose the one that best matches your roof.",
    options: [
      { value: "asphalt", label: "Asphalt shingles", hint: "Standard 3-tab or architectural shingles" },
      { value: "metal", label: "Metal", hint: "Our screw-down service is coming soon" },
      { value: "other", label: "Other", hint: "Tile, slate, flat / TPO, or not sure" },
    ],
  },
  {
    key: "pitch",
    title: "How steep is your roof?",
    hint: "Pick the one that looks most like your roof.",
    options: [
      { value: "low", label: "Low / flat", hint: "Under 4/12, a gentle slope" },
      { value: "standard", label: "Standard", hint: "4–8/12, the most common" },
      { value: "steep", label: "Steep", hint: "Over 8/12, cathedral style" },
    ],
  },
  {
    key: "issues",
    title: "Any of these issues right now?",
    hint: 'Select all that apply, or choose "None of the above".',
    multi: true,
    options: [
      { value: "leaks", label: "Active leaks", hint: "Water coming in when it rains" },
      { value: "granules", label: "Granules in gutters", hint: "Shingles shedding their granules" },
      { value: "streaks", label: "Streaks or moss", hint: "Black streaks or green growth" },
      { value: "none", label: "None of the above", hint: "Roof looks good overall" },
    ],
  },
];

type Answers = Record<Step["key"], string[]>;

export function RoofAgeQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ roofAge: [], material: [], pitch: [], issues: [] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const startedAt = useRef(0);
  const sending = useRef(false);

  // Fill-time spam check: the clock starts when the quiz mounts.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const total = STEPS.length + 1;
  const current = STEPS[step];

  function pick(s: Step, value: string) {
    setAnswers((a) => {
      if (!s.multi) return { ...a, [s.key]: [value] };
      const prev = a[s.key];
      if (value === "none") return { ...a, [s.key]: prev.includes("none") ? [] : ["none"] };
      const without = prev.filter((v) => v !== "none");
      return { ...a, [s.key]: without.includes(value) ? without.filter((v) => v !== value) : [...without, value] };
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => (typeof f.get(k) === "string" ? (f.get(k) as string) : "");
    const fields: Record<string, string> = {
      form: "quiz",
      source: "/#quiz",
      firstName: get("firstName"),
      phone: get("phone"),
      email: get("email"),
      address: get("address"),
      rf_trap: get("rf_trap"),
      "quiz.roofAge": answers.roofAge.join(","),
      "quiz.material": answers.material.join(","),
      "quiz.pitch": answers.pitch.join(","),
      "quiz.issues": answers.issues.join(","),
      "quiz.zip": get("zip"),
      "quiz.contactBy": get("contactBy"),
    };
    const r = await submitLead(fields, startedAt.current || Date.now() - 60_000);
    sending.current = false;
    setBusy(false);
    if (r.ok) setDone(fields.firstName);
    else setError(r.error ?? "");
  }

  if (done !== null) {
    return (
      <div className="card p-6 text-center sm:p-10" role="status">
        <h3 className="text-2xl font-extrabold">Thanks, {done}!</h3>
        <p className="mt-3 text-muted">
          We got your answers. We&apos;ll call you to go over them and {cta.quizNext}. Questions in the meantime? Call{" "}
          <a href="tel:+17753031672" className="font-semibold text-brand-dark">
            (775) 303-1672
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="card p-5 sm:p-8">
      <div className="mb-5 flex items-center justify-between text-sm text-muted">
        <span className="font-semibold text-navy">Your roof profile</span>
        <span>
          Step {step + 1} of {total}
        </span>
      </div>
      <div className="mb-6 h-1.5 overflow-hidden rounded bg-line" aria-hidden="true">
        <div className="h-full origin-left bg-brand transition-transform" style={{ transform: `scaleX(${(step + 1) / total})` }} />
      </div>

      {current ? (
        <fieldset>
          <legend className="font-display text-xl font-extrabold text-navy">{current.title}</legend>
          <p className="mt-1 text-sm text-muted">{current.hint}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {current.options.map((o) => {
              const on = answers[current.key].includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(current, o.value)}
                  className={`rounded-md border-2 p-4 text-left transition-colors ${on ? "border-brand bg-brand-tint" : "border-line hover:border-brand"} ${o.best ? "ring-1 ring-earth/40" : ""}`}
                >
                  <span className="block font-semibold text-navy">
                    {o.label}
                    {o.best && <span className="ml-2 rounded bg-earth-tint px-1.5 py-0.5 text-[11px] font-semibold text-earth uppercase">Best candidate</span>}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{o.hint}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex justify-between">
            <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)} disabled={step === 0}>
              ← Back
            </button>
            <button type="button" className="btn btn-dark" onClick={() => setStep(step + 1)} disabled={!answers[current.key].length}>
              Continue
            </button>
          </div>
        </fieldset>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <div>
            <h3 className="text-xl font-extrabold">Almost done: where should we send your results?</h3>
            <p className="mt-1 text-sm text-muted">We&apos;ll call you to go over your answers and {cta.quizNext}. No obligation.</p>
          </div>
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
              <input className="field" name="zip" required inputMode="numeric" pattern="[0-9]{5}" autoComplete="postal-code" />
            </label>
          </div>
          <label>
            <span className="field-label">Street address (optional)</span>
            <input className="field" name="address" autoComplete="street-address" />
          </label>
          <fieldset>
            <legend className="field-label">Preferred contact method</legend>
            <div className="flex flex-wrap gap-4 text-sm">
              {["Phone call", "Text", "Email", "Either works"].map((m, i) => (
                <label key={m} className="flex items-center gap-2">
                  <input type="radio" name="contactBy" value={m} defaultChecked={i === 0} /> {m}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-between gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)}>
              ← Back
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
              {busy ? "Sending…" : "Send my answers →"}
            </button>
          </div>
          {error && (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
