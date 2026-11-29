import { NextResponse } from "next/server";

import { AUTH_FLAG_COOKIE, SESSION_COOKIE } from "@/lib/auth-constants";
import { isOtpExpiredAuthError } from "@/lib/auth-magic";
import { magicLinkCallbackBridgeHtml, safeAuthNext } from "@/lib/auth-session-bridge";
import { completeMagicLinkAuth } from "@/lib/auth-verify";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "magiclink";
  const next = safeAuthNext(url.searchParams.get("next"));

  if (isOtpExpiredAuthError(url.search, "")) {
    return NextResponse.redirect(
      new URL(`/login?next=${encodeURIComponent(next)}#error=access_denied&error_code=otp_expired`, url.origin),
    );
  }

  const tokenHash = url.searchParams.get("token_hash");
  if (tokenHash) {
    const done = await completeMagicLinkAuth(tokenHash, type);
    if (!done.ok) {
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(done.error)}&next=${encodeURIComponent(next)}`, url.origin),
      );
    }
    const redirect = NextResponse.redirect(new URL(next, url.origin));
    const sid = done.response.cookies.get(SESSION_COOKIE);
    if (sid) redirect.cookies.set(sid);
    const flag = done.response.cookies.get(AUTH_FLAG_COOKIE);
    if (flag) redirect.cookies.set(flag);
    return redirect;
  }

  // Implicit flow: tokens live in the URL hash; serve a tiny client bridge.
  return new NextResponse(magicLinkCallbackBridgeHtml(next), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}