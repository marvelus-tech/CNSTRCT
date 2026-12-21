import assert from "node:assert/strict";
import test from "node:test";

import { buildMagicLinkCallbackUrl, sendMagicLink, supabaseTestState } from "./supabase";

test("sendMagicLink passes redirect_to as OTP query parameter", async () => {
  const priorUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const priorKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth.example.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-test-key";

  let capturedUrl = "";
  let capturedBody = "";
  supabaseTestState.fetch = (async (input, init) => {
    capturedUrl = String(input);
    capturedBody = String(init?.body ?? "");
    return new Response("{}", { status: 200 });
  }) as typeof fetch;

  try {
    const redirectTo = "https://bizos.example.test/api/auth/callback";
    const result = await sendMagicLink("owner@acme.test", redirectTo);
    assert.equal(result.ok, true);
    const url = new URL(capturedUrl);
    assert.equal(url.pathname, "/auth/v1/otp");
    assert.equal(url.searchParams.get("redirect_to"), redirectTo);
    const body = JSON.parse(capturedBody) as { email?: string; options?: unknown };
    assert.equal(body.email, "owner@acme.test");
    assert.equal(body.options, undefined);
  } finally {
    supabaseTestState.fetch = undefined;
    if (priorUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = priorUrl;
    if (priorKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = priorKey;
  }
});

test("buildMagicLinkCallbackUrl encodes token_hash and type", () => {
  const url = buildMagicLinkCallbackUrl("https://bizos.example.test/api/auth/callback", "hash+value", "magiclink");
  assert.equal(
    url,
    "https://bizos.example.test/api/auth/callback?token_hash=hash%2Bvalue&type=magiclink",
  );
});