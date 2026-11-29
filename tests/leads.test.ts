import { describe, expect, test, vi } from "vitest";
import { deliverLead, leadEmailHtml, leadSubject, parseLead, type Lead } from "@/lib/leads";
import { leadSmsBody } from "@/lib/sms";
import { POST } from "@/app/api/quote/route";

function fd(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

const inspection = {
  form: "inspection",
  firstName: "Jane",
  lastName: "Smith",
  phone: "(775) 555-0134",
  address: "Reno, NV",
  preferredDate: "2026-12-10",
  source: "/",
};

const lead: Lead = {
  form: "quiz",
  firstName: "Jane",
  phone: "7755550134",
  source: "/",
  quiz: { roofAge: "10-15", pitch: "medium" },
  receivedAt: "2026-11-27T20:00:00.000Z",
};

describe("parseLead", () => {
  test("accepts a full inspection lead and normalizes the phone", () => {
    const r = parseLead(fd(inspection));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lead).toMatchObject({ form: "inspection", firstName: "Jane", phone: "7755550134" });
  });

  test("rejects a missing phone", () => {
    expect(parseLead(fd({ ...inspection, phone: "" })).ok).toBe(false);
  });

  test("rejects a 7-digit phone", () => {
    expect(parseLead(fd({ ...inspection, phone: "555-0134" })).ok).toBe(false);
  });

  test("inspection needs an address and a date", () => {
    expect(parseLead(fd({ ...inspection, address: "" })).ok).toBe(false);
    expect(parseLead(fd({ ...inspection, preferredDate: "" })).ok).toBe(false);
  });

  test("accepts a notify lead with only name, phone and interest", () => {
    const r = parseLead(fd({ form: "notify", firstName: "Sam", phone: "775-555-0199", interest: "roof-coating", source: "/services/roof-coating" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lead.interest).toBe("roof-coating");
  });

  test("accepts a quick lead with only name, phone and roof size, and keeps roofSize", () => {
    const r = parseLead(fd({ form: "quick", firstName: "Sam", phone: "775-555-0199", interest: "roof-rejuvenation", roofSize: "1,500–2,500 sq ft", source: "/offers/x" }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lead).toMatchObject({ form: "quick", roofSize: "1,500–2,500 sq ft", interest: "roof-rejuvenation" });
  });

  test("keeps buildingType on a notify lead", () => {
    const r = parseLead(fd({ form: "notify", firstName: "Sam", phone: "775-555-0199", interest: "roof-coating", buildingType: "Warehouse", source: "/" }));
    expect(r.ok && r.lead.buildingType).toBe("Warehouse");
  });

  test("rejects an unknown form type", () => {
    expect(parseLead(fd({ ...inspection, form: "spam" })).ok).toBe(false);
  });

  test("cuts very long notes to 2000 characters", () => {
    const r = parseLead(fd({ ...inspection, notes: "x".repeat(20000) }));
    expect(r.ok && r.lead.notes?.length).toBe(2000);
  });

  test("collects quiz answers", () => {
    const r = parseLead(fd({ form: "quiz", firstName: "Jo", phone: "7755550111", source: "/", "quiz.roofAge": "10-15", "quiz.pitch": "steep" }));
    expect(r.ok && r.lead.quiz).toEqual({ roofAge: "10-15", pitch: "steep" });
  });
});

describe("estimate leads", () => {
  const est = {
    form: "estimate",
    firstName: "Pat",
    phone: "775-555-0142",
    zip: "89523",
    source: "/tools/screw-down-quote",
    "estimate.sqFt": "1750",
    "estimate.pitch": "standard",
    "estimate.height": "single",
    "estimate.rate": "2.25",
    "estimate.estimate": "3938",
    "estimate.low": "3623",
    "estimate.high": "4253",
  };

  test("parses an estimate lead and keeps whitelisted fields and zip", () => {
    const r = parseLead(fd(est));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lead.estimate).toMatchObject({ sqFt: "1750", pitch: "standard", height: "single", rate: "2.25", estimate: "3938", low: "3623" });
      expect(r.lead.zip).toBe("89523");
    }
  });

  test("drops unknown estimate keys", () => {
    const r = parseLead(fd({ ...est, "estimate.evil": "x", "estimate.area": "2000" }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lead.estimate).not.toHaveProperty("evil");
      expect(r.lead.estimate).not.toHaveProperty("area");
    }
  });

  test("rejects a non-Nevada zip", () => {
    const r = parseLead(fd({ ...est, zip: "96161" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Nevada zip/);
  });

  test("rejects a missing zip", () => {
    expect(parseLead(fd({ ...est, zip: "" })).ok).toBe(false);
  });

  test("SMS body includes the formatted estimate range", () => {
    const r = parseLead(fd(est));
    expect(r.ok && leadSmsBody(r.lead)).toContain("Estimate: $3,623–$4,253");
  });

  test("email lists estimate rows and zip", () => {
    const r = parseLead(fd(est));
    const html = r.ok ? leadEmailHtml(r.lead) : "";
    expect(html).toContain("Estimate: low");
    expect(html).toContain("Zip");
  });
});

describe("email handling", () => {
  test("a malformed email doesn't sink the lead; it's kept in the notes", () => {
    const r = parseLead(fd({ ...inspection, email: "bob@", notes: "Gate code 12" }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lead.email).toBeUndefined();
      expect(r.lead.notes).toContain("Email as typed: bob@");
      expect(r.lead.notes).toContain("Gate code 12");
    }
  });

  test("a valid email is kept", () => {
    const r = parseLead(fd({ ...inspection, email: "jane@example.com" }));
    expect(r.ok && r.lead.email).toBe("jane@example.com");
  });
});

describe("suspect leads", () => {
  test("a suspect lead is flagged in the subject", () => {
    expect(leadSubject({ ...lead, suspect: true })).toMatch(/^\[SUSPECT\] \[ROOF\]/);
  });
});

describe("leadEmailHtml", () => {
  test("escapes HTML in fields", () => {
    const html = leadEmailHtml({ ...lead, firstName: "<script>x</script>" });
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });

  test("includes the lead as JSON for the CRM", () => {
    expect(leadEmailHtml(lead)).toContain("&quot;form&quot;: &quot;quiz&quot;");
  });
});

describe("deliverLead", () => {
  test("development without a key writes one JSON file", async () => {
    const writeFile = vi.fn(async () => {});
    const r = await deliverLead(lead, { NODE_ENV: "development" }, { writeFile, send: vi.fn() });
    expect(r).toEqual({ ok: true });
    expect(writeFile).toHaveBeenCalledTimes(1);
    const [path, body] = writeFile.mock.calls[0] as unknown as [string, string];
    expect(path).toMatch(/\.tmp\/leads\/.*-quiz\.json$/);
    expect(JSON.parse(body).form).toBe("quiz");
  });

  test("production without a key fails with 503", async () => {
    const r = await deliverLead(lead, { NODE_ENV: "production" }, { writeFile: vi.fn(), send: vi.fn() });
    expect(r).toEqual({ ok: false, status: 503 });
  });

  test("production with keys emails CONTACT_EMAIL", async () => {
    const send = vi.fn(async () => ({ error: null }));
    const env = { NODE_ENV: "production", RESEND_API_KEY: "re_x", CONTACT_EMAIL: "owner@example.com" };
    const r = await deliverLead(lead, env, { writeFile: vi.fn(), send });
    expect(r).toEqual({ ok: true });
    const msg = (send.mock.calls[0] as unknown as [{ to: string; subject: string }])[0];
    expect(msg.to).toBe("owner@example.com");
    expect(msg.subject).toContain("[ROOF] quiz");
  });

  test("a Resend error fails with 502", async () => {
    const send = vi.fn(async () => ({ error: { message: "boom" } }));
    const env = { NODE_ENV: "production", RESEND_API_KEY: "re_x", CONTACT_EMAIL: "owner@example.com" };
    expect(await deliverLead(lead, env, { writeFile: vi.fn(), send })).toEqual({ ok: false, status: 502 });
  });
});

describe("POST /api/quote", () => {
  function req(ip: string, fields: Record<string, string>) {
    return new Request("http://localhost/api/quote", { method: "POST", body: fd(fields), headers: { "x-forwarded-for": ip } });
  }

  test("a filled honeypot gets a quiet 200 and no delivery", async () => {
    const res = await POST(req("10.0.0.1", { ...inspection, rf_trap: "http://spam" }));
    expect(res.status).toBe(200);
  });

  test("a fast (autofilled) real submission is delivered, not silently dropped", async () => {
    // No Resend key in tests, so delivery is attempted and fails with 503 instead of a quiet 200.
    const res = await POST(req("10.0.0.4", { ...inspection, elapsed: "900" }));
    expect(res.status).toBe(503);
  });

  test("invalid input is a 400 with the phone number", async () => {
    const res = await POST(req("10.0.0.2", { form: "inspection" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("(775) 303-1672");
  });

  test("the 6th request from one IP in 10 minutes is a 429", async () => {
    for (let i = 0; i < 5; i++) await POST(req("10.0.0.3", { form: "inspection" }));
    const res = await POST(req("10.0.0.3", { form: "inspection" }));
    expect(res.status).toBe(429);
  });
});
