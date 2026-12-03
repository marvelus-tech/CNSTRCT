import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-platform-"));
delete process.env.TREG_TOKEN;
delete process.env.TREG_ORG_ID;

test("registry lists prospect tools with treg connection", async () => {
  const { PLATFORM_TOOL_IDS, PLATFORM_TOOLS, CONNECTIONS_DEEP_LINK_FRAGMENT } = await import("./platform-tools");
  assert.equal(CONNECTIONS_DEEP_LINK_FRAGMENT, "#connections");
  assert.ok(PLATFORM_TOOL_IDS.includes("prospect_companies_search"));
  for (const id of PLATFORM_TOOL_IDS) {
    const def = PLATFORM_TOOLS[id]!;
    assert.equal(def.connection, "treg_budget");
    assert.equal(def.policy, "ask");
    assert.ok(def.costHintMicro > 0);
    assert.match(def.endpointId, /^treg\./);
  }
});

test("missing platform keys returns connection_required from runTool", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile } = await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  const user = await createUser({ email: "plat@cnstrct.local", name: "Plat" });
  await saveProfile({
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none",
    capital: "none",
    trades: "no",
    location: "Austin",
    constraints: "",
  });
  const bizId = "biz_plat_conn";
  const business = await insertBusinessWithProvisioningJobs(
    {
      id: bizId,
      userId: user.id,
      templateId: "home-services",
      name: "Plat",
      slug: "plat",
      city: "Austin",
      profileJson: null,
      orgoWorkspaceId: null,
      orgoComputerId: null,
      composioUserId: composioUserId(bizId),
      tregCustomerTag: tregCustomerTag(bizId),
      provisionStatus: "pending",
      provisionError: null,
      createIdempotencyKey: null,
    },
    [],
  );
  const agent = await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "scout",
    name: "Mara",
    title: "Scout",
    specialty: "Test",
    instructions: "Test",
    status: "active",
    tools: ["prospect_companies_search"],
  });

  const outcome = await runTool("prospect_companies_search", { q: "plumbers", limit: 3 }, {
    agent,
    business,
    city: business.city,
  });
  assert.equal(outcome.status, "connection_required");
  assert.match(outcome.output, /Connections/i);
  assert.ok(outcome.connection);
  assert.equal(outcome.connection?.connectionKey, "treg_platform");
});

test("missing business budget returns treg_budget connection", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile } = await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  process.env.TREG_TOKEN = "test-token";
  process.env.TREG_ORG_ID = "12345";

  const user = await createUser({ email: "budget@cnstrct.local", name: "Budget" });
  await saveProfile({
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none",
    capital: "none",
    trades: "no",
    location: "Austin",
    constraints: "",
  });
  const bizId = "biz_plat_budget";
  const business = await insertBusinessWithProvisioningJobs(
    {
      id: bizId,
      userId: user.id,
      templateId: "home-services",
      name: "Budget",
      slug: "budget",
      city: "Austin",
      profileJson: null,
      orgoWorkspaceId: null,
      orgoComputerId: null,
      composioUserId: composioUserId(bizId),
      tregCustomerTag: tregCustomerTag(bizId),
      provisionStatus: "pending",
      provisionError: null,
      createIdempotencyKey: null,
    },
    [],
  );
  const agent = await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "scout",
    name: "Mara",
    title: "Scout",
    specialty: "Test",
    instructions: "Test",
    status: "active",
    tools: ["prospect_companies_search"],
  });

  const outcome = await runTool("prospect_companies_search", { q: "plumbers", limit: 3 }, {
    agent,
    business,
    city: business.city,
  });
  assert.equal(outcome.status, "connection_required");
  assert.equal(outcome.connection?.connectionKey, "treg_budget");

  delete process.env.TREG_TOKEN;
  delete process.env.TREG_ORG_ID;
});

test("send_outreach without gmail connection returns connection_required", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile, upsertConnection } =
    await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  process.env.COMPOSIO_API_KEY = "ak_test_send_gate";

  const user = await createUser({ email: "gmail-gate@cnstrct.local", name: "Gate" });
  await saveProfile({
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none",
    capital: "none",
    trades: "no",
    location: "Austin",
    constraints: "",
  });
  const bizId = "biz_gmail_gate";
  const business = await insertBusinessWithProvisioningJobs(
    {
      id: bizId,
      userId: user.id,
      templateId: "home-services",
      name: "Gate",
      slug: "gmail-gate",
      city: "Austin",
      profileJson: null,
      orgoWorkspaceId: null,
      orgoComputerId: null,
      composioUserId: composioUserId(bizId),
      tregCustomerTag: tregCustomerTag(bizId),
      provisionStatus: "ready",
      provisionError: null,
      createIdempotencyKey: null,
    },
    [],
  );
  await upsertConnection({ businessId: bizId, toolkit: "gmail", status: "not_connected", connectedAccountId: null });
  const agent = await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "scout",
    name: "Mara",
    title: "Scout",
    specialty: "Test",
    instructions: "Test",
    status: "active",
    tools: ["send_outreach"],
  });

  const outcome = await runTool(
    "send_outreach",
    { to: "partner@example.com", subject: "Hi", body: "Hello" },
    { agent, business, city: business.city },
  );
  assert.equal(outcome.status, "connection_required");
  assert.equal(outcome.connection?.connectionKey, "composio_gmail");
  assert.match(outcome.output, /Gmail/i);

  delete process.env.COMPOSIO_API_KEY;
});

test("platform prospect tools require approval policy", async () => {
  const { policyFor } = await import("./policy");
  const decision = await policyFor("user", "prospect_email_verify");
  assert.equal(decision.decision, "ask");
  assert.match(decision.title, /verify an email/i);
});