import assert from "node:assert/strict";
import test from "node:test";

test("specialists inherit PLATFORM_TOOLS plus role extras", async () => {
  const { toolsForRole, roleToolExtras, BLUEPRINTS } = await import("./blueprint");
  const { PLATFORM_TOOL_IDS } = await import("./platform-tools");

  for (const role of ["scout", "matcher"] as const) {
    const tools = toolsForRole(role);
    const extras = roleToolExtras(role);
    for (const id of PLATFORM_TOOL_IDS) {
      assert.ok(tools.includes(id), `${role} missing platform tool ${id}`);
    }
    for (const extra of extras) {
      assert.ok(tools.includes(extra), `${role} missing extra ${extra}`);
    }
    for (const id of PLATFORM_TOOL_IDS) {
      assert.ok(!extras.includes(id), `platform tool ${id} should not be listed as a ${role} extra`);
    }
  }

  const orchestrator = toolsForRole("orchestrator");
  assert.deepEqual(orchestrator, [...roleToolExtras("orchestrator")]);
  for (const id of PLATFORM_TOOL_IDS) {
    assert.equal(orchestrator.includes(id), false);
  }

  const { hydrateBlueprintTools } = await import("./blueprint");
  for (const blueprint of Object.values(BLUEPRINTS)) {
    const hydrated = hydrateBlueprintTools(blueprint);
    for (const role of hydrated.roles) {
      const expected = toolsForRole(role.role, blueprint.templateId);
      assert.deepEqual(role.tools, expected, `${blueprint.templateId} ${role.role} tools drifted from toolsForRole`);
    }
  }
});

test("flip and liquidation scouts include spend and web_search", async () => {
  const { toolsForRole, SCOUT_SPEND_TEMPLATE_IDS } = await import("./blueprint");
  for (const templateId of SCOUT_SPEND_TEMPLATE_IDS) {
    const tools = toolsForRole("scout", templateId);
    assert.ok(tools.includes("spend"), templateId);
    assert.ok(tools.includes("web_search"), templateId);
  }
  const home = toolsForRole("scout", "home-services");
  assert.equal(home.includes("spend"), false);
  assert.ok(home.includes("web_search"));
});

test("orchestrator extras are delegate and list_leads", async () => {
  const { roleToolExtras } = await import("./blueprint");
  const extras = roleToolExtras("orchestrator");
  assert.ok(extras.includes("delegate"));
  assert.equal(extras.includes("shell"), false);
});

test("validateBlueprint passes for every shipped template including gov draft", async () => {
  const { BLUEPRINTS, validateBlueprint } = await import("./blueprint");
  const expected = [
    "content-clipping",
    "marketplace-local-flip",
    "marketplace-ship-flip",
    "liquidation-reseller",
    "amazon-influencer",
    "home-services",
    "gov-contract-broker",
    "mobile-detailing",
    "estate-clearance",
  ];
  for (const templateId of expected) {
    const blueprint = BLUEPRINTS[templateId];
    assert.ok(blueprint, `missing blueprint ${templateId}`);
    const check = validateBlueprint(blueprint);
    assert.equal(check.ok, true, `${templateId}: ${!check.ok ? check.reason : ""}`);
    const bizzie = blueprint.roles.find((role) => role.role === "orchestrator");
    assert.equal(bizzie?.name, "Bizzie", templateId);
  }
});