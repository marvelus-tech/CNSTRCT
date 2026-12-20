import assert from "node:assert/strict";
import test, { mock } from "node:test";
import {
  buildChatCompletionBody,
  callModel,
  ModelHttpError,
  normalizeToolSchemas,
} from "./model";
import type { ModelInput } from "./contracts";
import type { Agent, Business, Profile, StoredMessage } from "../types";

const ORIGINAL = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL)) delete process.env[key];
  }
  for (const [key, value] of Object.entries(ORIGINAL)) {
    process.env[key] = value;
  }
}

function stubInput(): ModelInput {
  return {
    agent: {
      id: "agt_o",
      role: "orchestrator",
      name: "Bizzie",
      tools: ["delegate"],
      businessId: "biz_1",
      userId: "usr_1",
      computerSeconds: 0,
      orgoComputerId: null,
    } as Agent,
    business: {
      id: "biz_1",
      name: "Austin Clip Studio",
      city: "Austin",
      templateId: "content-clipping",
      userId: "usr_1",
    } as Business,
    profile: { userId: "usr_1", location: "Austin, TX" } as Profile,
    trigger: { type: "user", text: "Hello" },
    turnRows: [] as StoredMessage[],
    leads: [],
  };
}

test("buildChatCompletionBody omits tools when schemas are empty", () => {
  const body = buildChatCompletionBody("grok-test", [{ role: "user", content: "Hi" }], []);
  assert.equal("tools" in body, false);
  assert.equal(body.model, "grok-test");
});

test("normalizeToolSchemas adds object parameters and additionalProperties false", () => {
  const normalized = normalizeToolSchemas([
    { type: "function", function: { name: "list_files", description: "List files.", parameters: { type: "object", properties: {} } } },
  ]);
  assert.equal(normalized.length, 1);
  const params = (normalized[0]!.function as { parameters: Record<string, unknown> }).parameters;
  assert.equal(params.type, "object");
  assert.equal(params.additionalProperties, false);
});

test("callModel retries xAI fallback model on 400 then succeeds", async () => {
  restoreEnv();
  process.env.XAI_API_KEY = "test-key";
  process.env.XAI_MODEL = "grok-4.7";
  delete process.env.OPENAI_API_KEY;

  let calls = 0;
  const restoreFetch = mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      calls += 1;
      const body = JSON.parse(String(init?.body)) as { model: string };
      if (body.model === "grok-4.7") {
        return new Response(JSON.stringify({ error: { message: "model not found" } }), { status: 400 });
      }
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: "Live reply", tool_calls: [] } }],
          usage: { total_tokens: 12 },
        }),
        { status: 200 },
      );
    },
  );

  const result = await callModel(stubInput(), []);
  restoreFetch.mock.restore();
  assert.equal(result.text, "Live reply");
  assert.ok(calls >= 2);
});

test("callModel throws ModelHttpError when every route fails", async () => {
  restoreEnv();
  process.env.XAI_API_KEY = "test-key";
  process.env.XAI_MODEL = "grok-4.7";
  delete process.env.OPENAI_API_KEY;

  const restoreFetch = mock.method(globalThis, "fetch", async () => {
    return new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400 });
  });

  await assert.rejects(() => callModel(stubInput(), []), (error: unknown) => {
    assert.ok(error instanceof ModelHttpError);
    assert.equal(error.status, 400);
    return true;
  });
  restoreFetch.mock.restore();
});