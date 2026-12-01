import assert from "node:assert/strict";
import test from "node:test";

const ORIGINAL = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL)) delete process.env[key];
  }
  for (const [key, value] of Object.entries(ORIGINAL)) {
    process.env[key] = value;
  }
}

test("integrationPublicState lists Treg, Composio, and LLM gaps on production", async () => {
  restoreEnv();
  process.env.VERCEL_ENV = "production";
  process.env.ORGO_API_KEY = "orgo_test";
  delete process.env.TREG_TOKEN;
  delete process.env.TREG_ORG_ID;
  delete process.env.COMPOSIO_API_KEY;
  delete process.env.XAI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  const { integrationPublicState } = await import("./deployment-integrations");
  const state = integrationPublicState();
  assert.equal(state.deployment, "production");
  assert.deepEqual(state.readinessGaps, ["treg", "composio", "llm"]);
  assert.equal(state.showReadinessBanner, true);
  assert.ok(state.bannerMessage?.includes("Treg"));
});

test("integrationPublicState hides banner when readiness integrations are set", async () => {
  restoreEnv();
  process.env.VERCEL_ENV = "production";
  process.env.ORGO_API_KEY = "orgo_test";
  process.env.TREG_TOKEN = "t";
  process.env.TREG_ORG_ID = "o";
  process.env.COMPOSIO_API_KEY = "c";
  process.env.XAI_API_KEY = "xai";

  const { integrationPublicState } = await import("./deployment-integrations");
  const state = integrationPublicState();
  assert.equal(state.readinessGaps.length, 0);
  assert.equal(state.showReadinessBanner, false);
});