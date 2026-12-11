import { normalizeBetaEmail } from "./beta-access";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type WaitlistInput = {
  email: string;
  verticalInterest?: string;
  sourcePage?: string;
};

export function parseWaitlistInput(body: unknown): { ok: true; value: WaitlistInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Send email in the request body." };
  }
  const record = body as Record<string, unknown>;
  const email = normalizeBetaEmail(String(record.email ?? ""));
  if (!email || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const verticalInterest = String(record.verticalInterest ?? record.vertical ?? "").trim().slice(0, 120);
  const sourcePage = String(record.sourcePage ?? record.source ?? "").trim().slice(0, 200);
  return { ok: true, value: { email, verticalInterest, sourcePage } };
}