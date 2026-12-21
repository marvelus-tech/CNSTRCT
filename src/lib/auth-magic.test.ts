import assert from "node:assert/strict";
import test from "node:test";

import {
  friendlyMagicLinkProviderError,
  isOtpExpiredAuthError,
  issueMagicLink,
  magicLinkEmailRedirectTo,
  resolveMagicLinkSiteOrigin,
} from "./auth-magic";
import { resendTestState } from "./email/send";
import { supabaseTestState } from "./supabase";

test("friendlyMagicLinkProviderError uses a calm default", () => {
  assert.match(friendlyMagicLinkProviderError(), /could not send an email/i);
  assert.doesNotMatch(friendlyMagicLinkProviderError("upstream failed"), /provider rejected/i);
});

test("friendlyMagicLinkProviderError maps rate limits", () => {
  assert.equal(
    friendlyMagicLinkProviderError('{"msg":"Email rate limit exceeded"}'),
    "Too many attempts. Wait a minute and try again.",
  );
});

test("friendlyMagicLinkProviderError maps invalid email", () => {
  assert.equal(friendlyMagicLinkProviderError("Email address is invalid"), "Enter a valid email address.");
});

test("magicLinkEmailRedirectTo targets the server auth callback", () => {
  assert.equal(
    magicLinkEmailRedirectTo("https://cnstrct-mu.vercel.app"),
    "https://cnstrct-mu.vercel.app/api/auth/callback",
  );
  assert.equal(
    magicLinkEmailRedirectTo("https://cnstrct-mu.vercel.app/"),
    "https://cnstrct-mu.vercel.app/api/auth/callback",
  );
});

test("resolveMagicLinkSiteOrigin prefers NEXT_PUBLIC_SITE_URL", () => {
  const prior = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://cnstrct-mu.vercel.app";
  try {
    const request = new Request("http://localhost:3000/api/auth/magic-link", { method: "POST" });
    assert.equal(resolveMagicLinkSiteOrigin(request), "https://cnstrct-mu.vercel.app");
  } finally {
    if (prior === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = prior;
  }
});

test("isOtpExpiredAuthError reads query and hash", () => {
  assert.equal(isOtpExpiredAuthError("?error_code=otp_expired", ""), true);
  assert.equal(isOtpExpiredAuthError("", "#error=access_denied&error_code=otp_expired"), true);
  assert.equal(isOtpExpiredAuthError("?next=/command-center", ""), false);
});

test("issueMagicLink uses admin generate_link and Resend when configured", async () => {
  const envKeys = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "RESEND_API_KEY",
    "EMAIL_FROM",
  ] as const;
  const prior: Partial<Record<(typeof envKeys)[number], string | undefined>> = {};
  for (const key of envKeys) prior[key] = process.env[key];

  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-test-key";
  process.env.RESEND_API_KEY = "re_test";
  process.env.EMAIL_FROM = "BizOS <hello@example.com>";

  const calls: { url: string; body: string }[] = [];
  supabaseTestState.fetch = (async (input, init) => {
    calls.push({ url: String(input), body: String(init?.body ?? "") });
    if (String(input).includes("/admin/generate_link")) {
      return new Response(JSON.stringify({ hashed_token: "abc123", verification_type: "magiclink" }), {
        status: 200,
      });
    }
    return new Response("unexpected supabase call", { status: 500 });
  }) as typeof fetch;

  resendTestState.fetch = (async (input, init) => {
    calls.push({ url: String(input), body: String(init?.body ?? "") });
    return new Response(JSON.stringify({ id: "email_1" }), { status: 200 });
  }) as typeof fetch;

  try {
    const redirectTo = "https://bizos.example.test/api/auth/callback";
    const result = await issueMagicLink("owner@acme.test", redirectTo, "test-branded-magic");
    assert.equal(result.ok, true);
    const generateCall = calls.find((c) => c.url.includes("/admin/generate_link"));
    assert.ok(generateCall);
    const generateBody = JSON.parse(generateCall.body) as { email?: string; options?: { redirect_to?: string } };
    assert.equal(generateBody.email, "owner@acme.test");
    assert.equal(generateBody.options?.redirect_to, redirectTo);

    const resendCall = calls.find((c) => c.url.includes("api.resend.com"));
    assert.ok(resendCall);
    const resendBody = JSON.parse(resendCall.body) as { subject?: string; text?: string };
    assert.equal(resendBody.subject, "Your BizOS sign-in link");
    assert.match(resendBody.text ?? "", /token_hash=abc123/);
    assert.equal(calls.some((c) => c.url.includes("/auth/v1/otp")), false);
  } finally {
    supabaseTestState.fetch = undefined;
    resendTestState.fetch = undefined;
    for (const key of envKeys) {
      const value = prior[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("issueMagicLink falls back to OTP when Resend is not configured", async () => {
  const envKeys = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "RESEND_API_KEY",
    "EMAIL_FROM",
  ] as const;
  const prior: Partial<Record<(typeof envKeys)[number], string | undefined>> = {};
  for (const key of envKeys) prior[key] = process.env[key];

  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-test-key";
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;

  let otpUrl = "";
  supabaseTestState.fetch = (async (input) => {
    otpUrl = String(input);
    return new Response("{}", { status: 200 });
  }) as typeof fetch;

  try {
    const redirectTo = "https://bizos.example.test/api/auth/callback";
    const result = await issueMagicLink("owner@acme.test", redirectTo, "test-fallback-magic");
    assert.equal(result.ok, true);
    const url = new URL(otpUrl);
    assert.equal(url.pathname, "/auth/v1/otp");
    assert.equal(url.searchParams.get("redirect_to"), redirectTo);
  } finally {
    supabaseTestState.fetch = undefined;
    for (const key of envKeys) {
      const value = prior[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});