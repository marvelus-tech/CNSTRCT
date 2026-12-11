import { NextResponse } from "next/server";

import { enrollInWaitlist } from "@/lib/store";
import { parseWaitlistInput } from "@/lib/waitlist";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const honeypot = String(record.company_fax ?? "").trim();
  if (honeypot) {
    return NextResponse.json({ ok: true, duplicate: false, thanks: true });
  }

  const parsed = parseWaitlistInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const result = await enrollInWaitlist(parsed.value);
  return NextResponse.json({
    ok: true,
    duplicate: result.duplicate,
    thanks: true,
    email: result.entry.email,
  });
}