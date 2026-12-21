import { supabaseConfigured as supabaseConfiguredFromAdapters } from "./agent/adapters";

export const supabaseConfigured = supabaseConfiguredFromAdapters;

/** Test-only override for Supabase Auth HTTP (parallel-safe vs mocking global fetch). */
export const supabaseTestState: { fetch: typeof fetch | undefined } = { fetch: undefined };

function supabaseFetch(input: RequestInfo | URL, init?: RequestInit) {
  return (supabaseTestState.fetch ?? fetch)(input, init);
}

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url, key };
}

function adminConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return { url, serviceKey };
}

export function supabaseAdminConfigured() {
  return adminConfig() !== null;
}

/** Build a one-hop BizOS callback URL from admin `generate_link` tokens. */
export function buildMagicLinkCallbackUrl(
  callbackBase: string,
  hashedToken: string,
  verificationType = "magiclink",
) {
  const base = callbackBase.replace(/\/$/, "");
  const params = new URLSearchParams({
    token_hash: hashedToken,
    type: verificationType,
  });
  return `${base}?${params.toString()}`;
}

/** Admin generate_link for branded magic-link emails (server-only). */
export async function generateAdminMagicLink(email: string, redirectTo: string) {
  const admin = adminConfig();
  if (!admin) return { ok: false as const, reason: "unconfigured" as const };
  const response = await supabaseFetch(`${admin.url}/auth/v1/admin/generate_link`, {
    method: "POST",
    headers: {
      apikey: admin.serviceKey,
      Authorization: `Bearer ${admin.serviceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "magiclink",
      email,
      options: { redirect_to: redirectTo },
    }),
  });
  if (!response.ok) {
    return { ok: false as const, reason: "provider" as const, detail: (await response.text()).slice(0, 300) };
  }
  const json = (await response.json()) as {
    hashed_token?: string;
    verification_type?: string;
    properties?: { hashed_token?: string; verification_type?: string };
  };
  const hashedToken = json.hashed_token ?? json.properties?.hashed_token;
  const verificationType = json.verification_type ?? json.properties?.verification_type ?? "magiclink";
  if (!hashedToken) {
    return { ok: false as const, reason: "provider" as const, detail: "missing hashed_token" };
  }
  const signInUrl = buildMagicLinkCallbackUrl(redirectTo, hashedToken, verificationType);
  return { ok: true as const, signInUrl };
}

export async function sendMagicLink(email: string, emailRedirectTo: string) {
  const supabase = config();
  if (!supabase) return { ok: false as const, reason: "unconfigured" as const };
  const otpUrl = new URL(`${supabase.url}/auth/v1/otp`);
  otpUrl.searchParams.set("redirect_to", emailRedirectTo);
  const response = await supabaseFetch(otpUrl.toString(), {
    method: "POST",
    headers: {
      apikey: supabase.key,
      Authorization: `Bearer ${supabase.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      create_user: true,
    }),
  });
  if (!response.ok) {
    return { ok: false as const, reason: "provider" as const, detail: (await response.text()).slice(0, 300) };
  }
  return { ok: true as const };
}

export async function userFromAccessToken(accessToken: string) {
  const supabase = config();
  if (!supabase) return { ok: false as const, reason: "unconfigured" as const };
  const response = await supabaseFetch(`${supabase.url}/auth/v1/user`, {
    headers: {
      apikey: supabase.key,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) return { ok: false as const, reason: "provider" as const };
  const json = (await response.json()) as { email?: string; id?: string };
  const email = json.email;
  const authSubject = json.id;
  if (!email) return { ok: false as const, reason: "provider" as const };
  return { ok: true as const, email, authSubject: authSubject ?? null };
}

export async function verifyMagicLink(tokenHash: string, type: string) {
  const supabase = config();
  if (!supabase) return { ok: false as const, reason: "unconfigured" as const };
  const response = await supabaseFetch(`${supabase.url}/auth/v1/verify`, {
    method: "POST",
    headers: {
      apikey: supabase.key,
      Authorization: `Bearer ${supabase.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ type, token_hash: tokenHash }),
  });
  if (!response.ok) return { ok: false as const, reason: "provider" as const };
  const json = (await response.json()) as { user?: { email?: string; id?: string } };
  const email = json.user?.email;
  const authSubject = json.user?.id;
  if (!email) return { ok: false as const, reason: "provider" as const };
  return { ok: true as const, email, authSubject: authSubject ?? null };
}
