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

test("getModelProviderSummary returns mock when no LLM keys are set", async () => {
  restoreEnv();
  delete process.env.XAI_API_KEY;
  delete process.env.OPENAI_API_KEY;

  const { getModelProviderSummary, modelMode } = await import("./model");
  const summary = getModelProviderSummary();
  assert.equal(summary.mode, "mock");
  assert.equal(summary.vendor, "mock");
  assert.equal(summary.modelId, null);
  assert.equal(summary.live, false);
  assert.equal(modelMode(), "mock");
});

test("getModelProviderSummary prefers xAI when XAI_API_KEY is set", async () => {
  restoreEnv();
  process.env.XAI_API_KEY = "test-key";
  process.env.XAI_MODEL = "grok-test";
  process.env.OPENAI_API_KEY = "openai-key";

  const { getModelProviderSummary } = await import("./model");
  const summary = getModelProviderSummary();
  assert.equal(summary.mode, "xai");
  assert.equal(summary.vendor, "xai");
  assert.equal(summary.modelId, "grok-test");
  assert.equal(summary.live, true);
});

test("getModelProviderSummary uses OpenAI when only OPENAI_API_KEY is set", async () => {
  restoreEnv();
  delete process.env.XAI_API_KEY;
  process.env.OPENAI_API_KEY = "openai-key";
  process.env.OPENAI_MODEL = "gpt-test";

  const { getModelProviderSummary } = await import("./model");
  const summary = getModelProviderSummary();
  assert.equal(summary.mode, "openai");
  assert.equal(summary.vendor, "openai");
  assert.equal(summary.modelId, "gpt-test");
  assert.equal(summary.live, true);
});

test("getModelProviderSummary defaults model id when env vars omit model name", async () => {
  restoreEnv();
  process.env.XAI_API_KEY = "test-key";
  delete process.env.XAI_MODEL;

  const { getModelProviderSummary } = await import("./model");
  const summary = getModelProviderSummary();
  assert.equal(summary.modelId, "grok-4.7");
});

test("xaiModelFallbackChain prefers grok-4.6 and grok-4.3 after the configured primary", async () => {
  const { xaiModelFallbackChain } = await import("./model");
  assert.deepEqual(xaiModelFallbackChain("grok-4.7"), ["grok-4.7", "grok-4.6", "grok-4.3"]);
  assert.deepEqual(xaiModelFallbackChain("grok-4.6"), ["grok-4.6", "grok-4.3"]);
  assert.deepEqual(xaiModelFallbackChain("grok-4.3"), ["grok-4.3", "grok-4.6"]);
  assert.notEqual(xaiModelFallbackChain("grok-4.7").join(","), "grok-4.7,grok-3,grok-4-fast-reasoning");
});