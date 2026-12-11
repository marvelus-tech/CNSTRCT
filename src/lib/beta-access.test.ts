import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-beta-"));

test("beta gating off allows construct access", async () => {
  const prev = process.env.BETA_GATING_ENABLED;
  delete process.env.BETA_GATING_ENABLED;
  const { assertBetaConstructAccess } = await import("./beta-access");
  const { upsertUserForAuth } = await import("./store");
  const user = await upsertUserForAuth({
    email: `open-${Date.now()}@example.com`,
    name: "Owner",
    authSubject: null,
  });
  const result = await assertBetaConstructAccess(user);
  assert.equal(result.ok, true);
  if (prev === undefined) delete process.env.BETA_GATING_ENABLED;
  else process.env.BETA_GATING_ENABLED = prev;
});

test("beta gating blocks users not on allowlist", async () => {
  const prevGate = process.env.BETA_GATING_ENABLED;
  const prevList = process.env.BETA_ALLOWLIST_EMAILS;
  process.env.BETA_GATING_ENABLED = "true";
  process.env.BETA_ALLOWLIST_EMAILS = "invited@example.com";
  const { assertBetaConstructAccess, betaGatingEnabled } = await import("./beta-access");
  const { upsertUserForAuth } = await import("./store");
  assert.equal(betaGatingEnabled(), true);
  const user = await upsertUserForAuth({
    email: `blocked-${Date.now()}@example.com`,
    name: "Wait",
    authSubject: null,
  });
  const result = await assertBetaConstructAccess(user);
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, "beta_private");
  if (prevGate === undefined) delete process.env.BETA_GATING_ENABLED;
  else process.env.BETA_GATING_ENABLED = prevGate;
  if (prevList === undefined) delete process.env.BETA_ALLOWLIST_EMAILS;
  else process.env.BETA_ALLOWLIST_EMAILS = prevList;
});