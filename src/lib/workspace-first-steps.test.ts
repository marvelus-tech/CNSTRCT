import assert from "node:assert/strict";
import test from "node:test";

import { LIVE_TEMPLATE_IDS } from "@/lib/copy";
import { blueprintFor } from "@/lib/agent/blueprint";
import { firstStepsChecklist } from "@/lib/workspace-first-steps";

const EM_DASH = /\u2014/;
const DESK = /\bdesk\b/i;

test("every live template has a first-15-minutes checklist", () => {
  for (const templateId of LIVE_TEMPLATE_IDS) {
    const blueprint = blueprintFor(templateId);
    assert.ok(blueprint, `missing blueprint for ${templateId}`);
    const scout = blueprint.roles.find((role) => role.role === "scout")!.name;
    const matcher = blueprint.roles.find((role) => role.role === "matcher")!.name;
    const checklist = firstStepsChecklist(templateId, {
      orchestrator: "Bizzie",
      scout,
      matcher,
    });
    assert.ok(checklist, `missing checklist for ${templateId}`);
    assert.equal(checklist.steps.length, 4, templateId);
    const blob = [checklist.summaryTitle, ...checklist.steps].join("\n");
    assert.doesNotMatch(blob, EM_DASH, `em dash in ${templateId}`);
    assert.doesNotMatch(blob, DESK, `"desk" in ${templateId}`);
    assert.match(blob, /Connections|Computers|Routines|Approve/i);
    assert.ok(blob.includes(scout), `scout name in ${templateId}`);
    assert.ok(blob.includes(matcher), `matcher name in ${templateId}`);
  }
});

test("non-live template returns no checklist", () => {
  assert.equal(
    firstStepsChecklist("gov-contract-broker", { orchestrator: "Bizzie", scout: "Sam", matcher: "Rue" }),
    null,
  );
});