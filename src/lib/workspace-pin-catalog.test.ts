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