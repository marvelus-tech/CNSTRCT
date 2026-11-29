import assert from "node:assert/strict";
import test from "node:test";

import {
  hashHasSupabaseAccessToken,
  implicitAuthHashRedirectTarget,
  magicLinkCallbackBridgeHtml,
  parseSupabaseAuthHash,
  safeAuthNext,
} from "./auth-session-bridge";

test("parseSupabaseAuthHash reads access and refresh tokens", () => {
  const parsed = parseSupabaseAuthHash(
    "#access_token=abc123&refresh_token=def456&type=magiclink&expires_in=3600",
  );
  assert.equal(parsed.accessToken, "abc123");
  assert.equal(parsed.refreshToken, "def456");
  assert.equal(parsed.type, "magiclink");
});

test("hashHasSupabaseAccessToken is false for empty hash", () => {
  assert.equal(hashHasSupabaseAccessToken(""), false);
  assert.equal(hashHasSupabaseAccessToken("#type=magiclink"), false);
});

test("safeAuthNext blocks open redirects", () => {
  assert.equal(safeAuthNext("/command-center"), "/command-center");
  assert.equal(safeAuthNext("https://evil.test"), "/command-center");
  assert.equal(safeAuthNext("//evil.test/path"), "/command-center");
  assert.equal(safeAuthNext(null), "/command-center");
});

test("magicLinkCallbackBridgeHtml posts tokens to the bridge route", () => {
  const html = magicLinkCallbackBridgeHtml("/command-center");
  assert.match(html, /\/api\/auth\/bridge/);
  assert.match(html, /access_token/);
  assert.match(html, /"\/command-center"/);
});

test("implicitAuthHashRedirectTarget sends root hash lands to callback with next and hash", () => {
  const hash = "#access_token=tok&refresh_token=ref&type=signup";
  const target = implicitAuthHashRedirectTarget("/", hash, "");
  assert.equal(target, `/api/auth/callback?next=${encodeURIComponent("/command-center")}${hash}`);
});

test("implicitAuthHashRedirectTarget no-ops on login, callback, errors, and missing tokens", () => {
  const hash = "#access_token=tok";
  assert.equal(implicitAuthHashRedirectTarget("/login", hash, ""), null);
  assert.equal(implicitAuthHashRedirectTarget("/api/auth/callback", hash, "?next=/x"), null);
  assert.equal(implicitAuthHashRedirectTarget("/", "", ""), null);
  assert.equal(implicitAuthHashRedirectTarget("/", "#type=signup", ""), null);
  assert.equal(
    implicitAuthHashRedirectTarget("/", "#error=access_denied&error_code=otp_expired", ""),
    null,
  );
});

test("implicitAuthHashRedirectTarget respects next query and override", () => {
  const hash = "#access_token=tok";
  assert.equal(
    implicitAuthHashRedirectTarget("/", hash, "?next=%2Fconstructing"),
    `/api/auth/callback?next=${encodeURIComponent("/constructing")}${hash}`,
  );
  assert.equal(
    implicitAuthHashRedirectTarget("/", hash, "", "/dashboard"),
    `/api/auth/callback?next=${encodeURIComponent("/dashboard")}${hash}`,
  );
  assert.equal(
    implicitAuthHashRedirectTarget("/", hash, "?next=https://evil.test", ""),
    `/api/auth/callback?next=${encodeURIComponent("/command-center")}${hash}`,
  );
});