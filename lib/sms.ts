import { site } from "@/content/site";
import type { Lead } from "./leads";
import { formatUSD } from "./screwDownEstimate";

/**
 * Optional SMS alert via Twilio's REST API (no SDK). Never throws: if Twilio isn't
 * configured or the send fails, it logs and returns false. Email is the backup.
 * Env: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM, ALERT_SMS_TO (optional).
 */
export async function sendSmsAlert(body: string, env: Record<string, string | undefined> = process.env): Promise<boolean> {
  const sid = env.TWILIO_ACCOUNT_SID;
  const token = env.TWILIO_AUTH_TOKEN;
  const from = env.TWILIO_FROM;
  const to = env.ALERT_SMS_TO || site.phone;
  if (!sid || !token || !from) return false;
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ From: from, To: to, Body: body }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[sms] Twilio send failed:", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[sms] Twilio send error:", err);
    return false;
  }
}

function shorten(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function estimateLine(lead: Lead): string {
  const low = Number(lead.estimate?.low);
  const high = Number(lead.estimate?.high);
  if (!lead.estimate?.low || !lead.estimate?.high || !Number.isFinite(low) || !Number.isFinite(high)) return "";
  return `Estimate: ${formatUSD(low)}–${formatUSD(high)}`;
}

export function leadSmsBody(lead: Lead): string {
  const what = lead.interest || lead.form;
  return [
    `New Roof Fortress lead (${what})`,
    `${[lead.firstName, lead.lastName].filter(Boolean).join(" ")}: +1${lead.phone}`,
    estimateLine(lead),
    lead.address ? `Address: ${shorten(lead.address, 80)}` : "",
    lead.notes ? `"${shorten(lead.notes, 120)}"` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
