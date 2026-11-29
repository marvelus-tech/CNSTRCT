import { NextResponse } from "next/server";

import { issueMagicLink, magicLinkEmailRedirectTo, resolveMagicLinkSiteOrigin } from "@/lib/auth-magic";

export const runtime = "nodejs";

/** @deprecated Prefer POST /api/auth/magic-link */
export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string };
  const email = body.email ?? "";
  const emailRedirectTo = magicLinkEmailRedirectTo(resolveMagicLinkSiteOrigin(request));
  const rateKey = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const result = await issueMagicLink(email, emailRedirectTo, rateKey);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
