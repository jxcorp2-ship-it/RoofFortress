/**
 * Leads: parse a form submission and deliver it.
 *
 * deliverLead() is the one place leads leave the site. Today it emails the owner
 * (Resend), with the lead as a JSON block a future CRM can import. To switch to the
 * CRM later, change this function only.
 */
import { site } from "@/content/site";
import { leadSmsBody, sendSmsAlert } from "./sms";

export const LEAD_FORMS = ["inspection", "notify", "quiz", "quick", "estimate"] as const;
export type LeadForm = (typeof LEAD_FORMS)[number];

export type Lead = {
  form: LeadForm;
  firstName: string;
  lastName?: string;
  phone: string;
  email?: string;
  address?: string;
  roofType?: string;
  roofAge?: string;
  preferredDate?: string;
  preferredTime?: string;
  notes?: string;
  /** Service slug for "notify" leads. */
  interest?: string;
  /** Hero-form qualifier on offer pages. */
  roofSize?: string;
  buildingType?: string;
  quiz?: Record<string, string>;
  /** Screw-down quote tool inputs and result, whitelisted by ESTIMATE_KEYS. */
  estimate?: Record<string, string>;
  /** Nevada zip (89xxx), required on estimate leads. */
  zip?: string;
  /** Filled faster than a person usually can (often just autofill). Delivered, but flagged. */
  suspect?: boolean;
  /** Page path the lead came from. */
  source: string;
  receivedAt: string;
};

const NOTES_MAX = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELD_MAX = 200;
const OPTIONAL = ["lastName", "email", "address", "roofType", "roofAge", "preferredDate", "preferredTime", "interest", "roofSize", "buildingType"] as const;

export const ESTIMATE_KEYS = ["area", "squares", "pitch", "height", "fastener", "boots", "ridge", "stitch", "screws", "low", "high", "perSqFt", "minimumApplied"] as const;
const NEVADA_ZIP = /^89\d{3}$/;

function str(v: FormDataEntryValue | null, max = FIELD_MAX): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export type ParseResult = { ok: true; lead: Lead } | { ok: false; error: string };

export function parseLead(form: FormData, now: Date = new Date()): ParseResult {
  const type = str(form.get("form")) as LeadForm;
  if (!LEAD_FORMS.includes(type)) return { ok: false, error: "Unknown form." };

  const firstName = str(form.get("firstName"));
  const digits = str(form.get("phone")).replace(/\D/g, "");
  const phone = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (!firstName) return { ok: false, error: "Please add your first name." };
  if (phone.length !== 10) return { ok: false, error: "Please add a 10-digit phone number." };

  const lead: Lead = { form: type, firstName, phone, source: str(form.get("source")) || "/", receivedAt: now.toISOString() };
  for (const key of OPTIONAL) {
    const v = str(form.get(key));
    if (v) lead[key] = v;
  }
  // A typo'd email must not sink the lead (Resend rejects a bad replyTo): keep it in the notes instead.
  if (lead.email && !EMAIL.test(lead.email)) {
    lead.notes = `Email as typed: ${lead.email}`;
    delete lead.email;
  }
  const notes = str(form.get("notes"), NOTES_MAX);
  if (notes) lead.notes = (lead.notes ? `${notes}\n${lead.notes}` : notes).slice(0, NOTES_MAX);

  const quiz: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (k.startsWith("quiz.")) quiz[k.slice(5)] = str(v);
  if (Object.keys(quiz).length) lead.quiz = quiz;

  if (type === "estimate") {
    const estimate: Record<string, string> = {};
    for (const key of ESTIMATE_KEYS) {
      const v = str(form.get(`estimate.${key}`));
      if (v) estimate[key] = v;
    }
    if (Object.keys(estimate).length) lead.estimate = estimate;
    const zip = str(form.get("zip"));
    if (!NEVADA_ZIP.test(zip)) return { ok: false, error: "Please add a Nevada zip code (89xxx)." };
    lead.zip = zip;
  }

  if (type === "inspection" && (!lead.address || !lead.preferredDate)) {
    return { ok: false, error: "Please add the property address and a preferred date." };
  }
  return { ok: true, lead };
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatPhone(p: string): string {
  return `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}`;
}

export function leadSubject(lead: Lead): string {
  return `${lead.suspect ? "[SUSPECT] " : ""}[ROOF] ${lead.form} — ${lead.firstName} — ${lead.interest || lead.roofType || "website"}`;
}

export function leadEmailHtml(lead: Lead): string {
  const rows: [string, string | undefined][] = [
    ["Form", lead.form],
    ["Name", [lead.firstName, lead.lastName].filter(Boolean).join(" ")],
    ["Phone", formatPhone(lead.phone)],
    ["Email", lead.email],
    ["Address", lead.address],
    ["Interested in", lead.interest],
    ["Roof size", lead.roofSize],
    ["Building type", lead.buildingType],
    ["Roof type", lead.roofType],
    ["Roof age", lead.roofAge],
    ["Preferred date", lead.preferredDate],
    ["Preferred time", lead.preferredTime],
    ["Zip", lead.zip],
    ["Notes", lead.notes],
    ...Object.entries(lead.quiz ?? {}).map(([k, v]) => [`Quiz: ${k}`, v] as [string, string]),
    ...Object.entries(lead.estimate ?? {}).map(([k, v]) => [`Estimate: ${k}`, v] as [string, string]),
    ["Page", lead.source],
  ];
  const body = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555"><b>${esc(k)}</b></td><td style="padding:4px 0">${esc(v!)}</td></tr>`)
    .join("");
  return [
    `<p><a href="tel:+1${lead.phone}">Call ${esc(formatPhone(lead.phone))}</a></p>`,
    `<table style="font-family:sans-serif;font-size:14px">${body}</table>`,
    `<p style="color:#888;font-size:12px">CRM import:</p>`,
    `<pre style="font-size:12px">${esc(JSON.stringify(lead, null, 2))}</pre>`,
  ].join("\n");
}

type Env = Record<string, string | undefined>;
type SendResult = { error: { message: string } | null };
export type DeliverDeps = {
  writeFile: (path: string, body: string) => Promise<void>;
  send: (msg: { from: string; to: string; subject: string; html: string; replyTo?: string }, apiKey: string) => Promise<SendResult>;
};

async function defaultWriteFile(path: string, body: string) {
  const fs = await import("node:fs/promises");
  const { dirname } = await import("node:path");
  await fs.mkdir(dirname(path), { recursive: true });
  await fs.writeFile(path, body);
}

async function defaultSend(msg: Parameters<DeliverDeps["send"]>[0], apiKey: string): Promise<SendResult> {
  const { Resend } = await import("resend");
  const res = await new Resend(apiKey).emails.send(msg);
  return { error: res.error ? { message: res.error.message } : null };
}

const defaultDeps: DeliverDeps = { writeFile: defaultWriteFile, send: defaultSend };

export type DeliverResult = { ok: true } | { ok: false; status: 503 | 502 };

export async function deliverLead(lead: Lead, env: Env = process.env, deps: DeliverDeps = defaultDeps): Promise<DeliverResult> {
  const apiKey = env.RESEND_API_KEY;
  const to = env.CONTACT_EMAIL;

  if (!apiKey || !to) {
    if (env.NODE_ENV === "development") {
      const name = `${lead.receivedAt.replace(/[:.]/g, "-")}-${lead.form}.json`;
      await deps.writeFile(`.tmp/leads/${name}`, JSON.stringify(lead, null, 2));
      console.info(`[lead] saved .tmp/leads/${name} (no RESEND_API_KEY in development)`);
      return { ok: true };
    }
    console.error("[lead] RESEND_API_KEY or CONTACT_EMAIL missing; lead not delivered.");
    return { ok: false, status: 503 };
  }

  const sent = await deps.send(
    {
      from: env.RESEND_FROM || `${site.name} <onboarding@resend.dev>`,
      to,
      subject: leadSubject(lead),
      html: leadEmailHtml(lead),
      ...(lead.email && { replyTo: lead.email }),
    },
    apiKey,
  );
  if (sent.error) {
    console.error("[lead] Resend error:", sent.error.message);
    return { ok: false, status: 502 };
  }

  // The SMS is a bonus: a failure never fails the lead (email already went out).
  await sendSmsAlert(leadSmsBody(lead), env);
  return { ok: true };
}
