import { allowMagicLinkIssue } from "./auth-rate-limit";
import { sendMagicLink } from "./supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Public site origin for magic-link redirects (prod should set NEXT_PUBLIC_SITE_URL). */
export function resolveMagicLinkSiteOrigin(request: Request): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
}

/** Supabase OTP `email_redirect_to` — server callback so the link finishes in one hop. */
export function magicLinkEmailRedirectTo(siteOrigin: string): string {
  return `${siteOrigin.replace(/\/$/, "")}/api/auth/callback`;
}

/** True when Supabase sent the user back with an expired magic link (query or hash). */
export function isOtpExpiredAuthError(search: string, hash: string): boolean {
  const read = (raw: string) => {
    if (!raw) return false;
    const params = new URLSearchParams(raw.replace(/^#/, ""));
    const code = params.get("error_code")?.toLowerCase();
    const err = params.get("error")?.toLowerCase();
    return code === "otp_expired" || err === "otp_expired";
  };
  return read(search) || read(hash);
}

const DEFAULT_SEND_FAILURE =
  "We could not send an email to that address. Try a different email or contact support if this continues.";

/** Map Supabase/provider OTP errors to plain language for the login UI. */
export function friendlyMagicLinkProviderError(detail?: string): string {
  const tryText = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes("rate limit") || lower.includes("too many")) {
      return "Too many attempts. Wait a minute and try again.";
    }
    if (lower.includes("signup") && lower.includes("disabled")) {
      return "Sign-in is not open for new addresses on this site yet. Contact support if you need access.";
    }
    if (lower.includes("invalid") && lower.includes("email")) {
      return "Enter a valid email address.";
    }
    if (lower.includes("email address is invalid") || lower.includes("unable to validate email")) {
      return "Enter a valid email address.";
    }
    return null;
  };

  if (!detail?.trim()) return DEFAULT_SEND_FAILURE;

  const direct = tryText(detail);
  if (direct) return direct;

  try {
    const parsed = JSON.parse(detail) as {
      msg?: string;
      message?: string;
      error_description?: string;
      error?: string;
    };
    const combined = [parsed.msg, parsed.message, parsed.error_description, parsed.error].filter(Boolean).join(" ");
    const fromJson = tryText(combined);
    if (fromJson) return fromJson;
  } catch {
    // plain text body from provider
  }

  return DEFAULT_SEND_FAILURE;
}

export async function issueMagicLink(email: string, emailRedirectTo: string, rateKey: string) {
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalized)) {
    return { ok: false as const, status: 400, error: "Enter a valid email address." };
  }
  if (!allowMagicLinkIssue(rateKey)) {
    return { ok: false as const, status: 429, error: "Too many attempts. Wait a minute and try again." };
  }
  const result = await sendMagicLink(normalized, emailRedirectTo);
  if (!result.ok && result.reason === "unconfigured") {
    return {
      ok: false as const,
      status: 400,
      error: "Magic links need NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }
  if (!result.ok) {
    const error =
      result.reason === "provider" ? friendlyMagicLinkProviderError(result.detail) : DEFAULT_SEND_FAILURE;
    const rateLimited = error === "Too many attempts. Wait a minute and try again.";
    return { ok: false as const, status: rateLimited ? 429 : 502, error };
  }
  return { ok: true as const };
}