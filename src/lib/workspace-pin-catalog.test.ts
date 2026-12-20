import assert from "node:assert/strict";
import test from "node:test";
import { LIVE_TEMPLATE_IDS } from "./copy";
import { allTemplatesHavePinCatalog, pinCatalogForTemplate } from "./workspace-pin-catalog";

test("every live template has pin catalog entries", () => {
  assert.equal(allTemplatesHavePinCatalog(), true);
  for (const templateId of LIVE_TEMPLATE_IDS) {
    const entries = pinCatalogForTemplate(templateId);
    assert.ok(entries.length > 0, templateId);
    for (const entry of entries) {
      assert.match(entry.rel, /^notes\//);
      assert.ok(entry.title.length > 0);
    }
  }
});

test("local flip catalog includes photo shot list", () => {
  const rels = pinCatalogForTemplate("marketplace-local-flip").map((e) => e.rel);
  assert.ok(rels.includes("notes/photo-shot-list.md"));
});

test("pin catalog rel paths match seed writers", async () => {
  const { plannedWorkspaceSeedPaths } = await import("./agent/workspace-seeds");
  const scout = { id: "agt_scout", role: "scout" as const, businessId: "biz", userId: "u" } as import("./types").Agent;
  const matcher = { id: "agt_match", role: "matcher" as const, businessId: "biz", userId: "u" } as import("./types").Agent;
  const agents = [scout, matcher];
  for (const templateId of LIVE_TEMPLATE_IDS) {
    const catalogRels = pinCatalogForTemplate(templateId).map((e) => e.rel);
    const seeded = plannedWorkspaceSeedPaths(
      { templateId, city: "Melbourne", businessName: "Smoke", flipPack: undefined },
      agents,
    );
    for (const rel of catalogRels) {
      assert.ok(seeded.includes(rel), `${templateId} missing seed for ${rel}`);
    }
  }
});