"use client";

/** Small form controls for the screw-down quote tool (radio cards, a stepper). */

type Option = { label: string };

export function RadioCards<K extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  extra,
}: {
  legend: string;
  name: string;
  options: Record<K, Option>;
  value: K;
  onChange: (k: K) => void;
  /** Optional note per option, e.g. "+$350 equipment fee". */
  extra?: (k: K) => string | null;
}) {
  const keys = Object.keys(options) as K[];
  return (
    <fieldset>
      <legend className="field-label">{legend}</legend>
      <div className="grid gap-2">
        {keys.map((k) => {
          const checked = k === value;
          const note = extra?.(k);
          return (
            <label
              key={k}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand-dark ${
                checked ? "border-brand bg-brand-tint" : "border-line bg-white hover:border-brand"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={k}
                checked={checked}
                onChange={() => onChange(k)}
                className="mt-1 accent-brand-dark"
              />
              <span>
                <span className="font-semibold text-navy">{options[k].label}</span>
                {note && <span className="block text-sm text-muted">{note}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  note,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  note?: string;
}) {
  const id = "stepper-" + label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div>
      <span id={id} className="field-label">
        {label}
      </span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={id}>
        <button
          type="button"
          className="btn btn-outline h-11 w-11 !p-0 text-xl"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Fewer: ${label}`}
        >
          −
        </button>
        <output className="w-8 text-center text-lg font-bold text-navy" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="btn btn-outline h-11 w-11 !p-0 text-xl"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`More: ${label}`}
        >
          +
        </button>
        {note && <span className="text-sm text-muted">{note}</span>}
      </div>
    </div>
  );
}
