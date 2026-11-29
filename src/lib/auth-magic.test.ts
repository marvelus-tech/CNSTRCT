import assert from "node:assert/strict";
import test from "node:test";

import {
  friendlyMagicLinkProviderError,
  isOtpExpiredAuthError,
  magicLinkEmailRedirectTo,
  resolveMagicLinkSiteOrigin,
} from "./auth-magic";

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