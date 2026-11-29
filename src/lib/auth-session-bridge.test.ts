import assert from "node:assert/strict";
import test from "node:test";

import {
  hashHasSupabaseAccessToken,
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