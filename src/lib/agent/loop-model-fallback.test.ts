import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-fallback-"));
process.env.BILLING_TEST_MODE = "true";
delete process.env.OPENAI_API_KEY;

const profile = {
  userId: "",
  interests: "woodworking",
  skills: "talking to neighbors",
  hasIdea: false,
  ideaText: "",
  space: "corner" as const,
  capital: "none" as const,
  trades: "maybe" as const,
  location: "Austin, TX",
  constraints: "",
};

const FALLBACK_NOTICE = "Falling back to the scripted demo model";

test("one live model failure yields one fallback notice across multi-step turns", async () => {
  process.env.XAI_API_KEY = "sk_test_fake";
  const originalFetch = globalThis.fetch;
  let liveCalls = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("/chat/completions")) {
      liveCalls += 1;
      return new Response(JSON.stringify({ error: { message: "Unauthorized" } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    return originalFetch(input, init);
  }) as typeof fetch;
  try {
    const { createUser, listRows, saveProfile } = await import("../store");
    const { grantTestEntitlement } = await import("../billing/entitlements");
    const { openDesk } = await import("./provision");
    const { enqueue } = await import("./loop");

    const user = await createUser({ email: "fallback@cnstrct.local", name: "Owner" });
    await saveProfile({ ...profile, userId: user.id });
    await grantTestEntitlement(user.id, "starter");
    const desk = await openDesk(user.id, { ...profile, userId: user.id });
    const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;

    await enqueue(bizzie.id, { type: "user", text: "Find tradies and draft outreach" });

    const rows = await listRows(bizzie.id);
    const fallbackNotices = rows.filter(
      (row) => row.kind === "notice" && String(row.body.text).includes(FALLBACK_NOTICE),
    );
    assert.equal(fallbackNotices.length, 1, "expected exactly one fallback notice on Bizzie");
    // Bizzie: one failed live call, then mock for later steps. Specialist task gets one live try.
    assert.equal(liveCalls, 2, "orchestrator must not retry live model within the same turn");

    const assistantRows = rows.filter((row) => row.kind === "message" && row.body.role === "assistant");
    assert.ok(assistantRows.length >= 1, "expected a scripted fallback assistant reply");
    const texts = assistantRows.map((row) => String(row.body.text));
    assert.equal(new Set(texts).size, texts.length, "assistant fallback replies must not duplicate");
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.XAI_API_KEY;
  }
});