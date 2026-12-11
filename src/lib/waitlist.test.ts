import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-waitlist-"));

test("parseWaitlistInput validates email", async () => {
  const { parseWaitlistInput } = await import("./waitlist");
  const bad = parseWaitlistInput({ email: "not-an-email" });
  assert.equal(bad.ok, false);
  const good = parseWaitlistInput({ email: " Owner@Example.COM ", verticalInterest: "home-services" });
  assert.equal(good.ok, true);
  if (good.ok) assert.equal(good.value.email, "owner@example.com");
});

test("enrollInWaitlist is idempotent per email", async () => {
  const { enrollInWaitlist } = await import("./store");
  const email = `wait-${Date.now()}@example.com`;
  const first = await enrollInWaitlist({ email, sourcePage: "/waitlist" });
  assert.equal(first.duplicate, false);
  const second = await enrollInWaitlist({ email, sourcePage: "/waitlist" });
  assert.equal(second.duplicate, true);
  assert.equal(second.entry.id, first.entry.id);
});

test("POST /api/waitlist accepts valid email", async () => {
  const { POST } = await import("../app/api/waitlist/route");
  const email = `api-${Date.now()}@example.com`;
  const response = await POST(
    new Request("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, sourcePage: "/test" }),
    }),
  );
  assert.equal(response.status, 200);
  const json = (await response.json()) as { ok?: boolean; duplicate?: boolean };
  assert.equal(json.ok, true);
  assert.equal(json.duplicate, false);
});