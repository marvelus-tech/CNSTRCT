import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-api-"));

test("live template gate includes video verticals and home-services", async () => {
  const { TEMPLATES } = await import("../templates");
  const liveIds = new Set(TEMPLATES.filter((item) => item.live).map((item) => item.id));
  for (const id of [
    "content-clipping",
    "marketplace-local-flip",
    "marketplace-ship-flip",
    "liquidation-reseller",
    "amazon-influencer",
    "home-services",
  ]) {
    assert.ok(liveIds.has(id), `expected ${id} live`);
  }
  assert.equal(TEMPLATES.find((item) => item.id === "gov-contract-broker")?.live, false);
  assert.equal(TEMPLATES.find((item) => item.id === "mobile-detailing")?.live, false);
  assert.equal(TEMPLATES.find((item) => item.id === "estate-clearance")?.live, false);
});