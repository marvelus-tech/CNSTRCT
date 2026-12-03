import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-platform-"));
delete process.env.TREG_TOKEN;
delete process.env.TREG_ORG_ID;
delete process.env.ORGO_API_KEY;

test("registry lists prospect tools with treg connection", async () => {
  const { PLATFORM_TOOL_IDS, PLATFORM_TOOLS, CONNECTIONS_DEEP_LINK_FRAGMENT } = await import("./platform-tools");
  assert.equal(CONNECTIONS_DEEP_LINK_FRAGMENT, "#connections");
  assert.ok(PLATFORM_TOOL_IDS.includes("prospect_companies_search"));
  const prospectIds = PLATFORM_TOOL_IDS.filter((id) => PLATFORM_TOOLS[id]!.kind === "prospect");
  assert.ok(prospectIds.length >= 5);
  for (const id of prospectIds) {
    const def = PLATFORM_TOOLS[id]!;
    assert.equal(def.connection, "treg_budget");
    assert.equal(def.policy, "ask");
    assert.ok(def.costHintMicro > 0);
    assert.match(def.endpointId ?? "", /^treg\./);
  }
});

test("registry lists research tools with orgo_computer connection", async () => {
  const { PLATFORM_TOOLS } = await import("./platform-tools");
  for (const id of ["web_research", "browse_page"] as const) {
    const def = PLATFORM_TOOLS[id]!;
    assert.equal(def.kind, "research");
    assert.equal(def.connection, "orgo_computer");
    assert.equal(def.toolkitId, "web_research");
    assert.equal(def.costHintMicro, 0);
    assert.equal(def.policy, "ask");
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

test("missing Orgo computer returns connection_required for web_research", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile } = await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  process.env.ORGO_API_KEY = "sk_test_research_gate";

  const user = await createUser({ email: "research-gate@cnstrct.local", name: "Research" });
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
  const bizId = "biz_research_gate";
  const business = await insertBusinessWithProvisioningJobs(
    {
      id: bizId,
      userId: user.id,
      templateId: "home-services",
      name: "Research",
      slug: "research-gate",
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
    tools: ["web_research"],
  });

  const outcome = await runTool(
    "web_research",
    { url: "https://example.com/" },
    { agent, business, city: business.city },
  );
  assert.equal(outcome.status, "connection_required");
  assert.equal(outcome.connection?.connectionKey, "orgo_computer");
  assert.equal(outcome.connection?.toolkitId, "web_research");
  assert.match(outcome.output, /Connections/i);
  assert.doesNotMatch(outcome.output, /\bOrgo\b/);
  assert.doesNotMatch(outcome.output ?? "", /\bdesk\b/i);

  delete process.env.ORGO_API_KEY;
});

test("missing Orgo key returns connection_required for browse_page", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile } = await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  delete process.env.ORGO_API_KEY;

  const user = await createUser({ email: "browse-key@cnstrct.local", name: "Browse" });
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
  const bizId = "biz_browse_key";
  const business = await insertBusinessWithProvisioningJobs(
    {
      id: bizId,
      userId: user.id,
      templateId: "home-services",
      name: "Browse",
      slug: "browse-key",
      city: "Austin",
      profileJson: null,
      orgoWorkspaceId: "ws_x",
      orgoComputerId: "comp_x",
      composioUserId: composioUserId(bizId),
      tregCustomerTag: tregCustomerTag(bizId),
      provisionStatus: "ready",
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
    tools: ["browse_page"],
  });

  const outcome = await runTool(
    "browse_page",
    { url: "https://example.com/" },
    { agent, business, city: business.city },
  );
  assert.equal(outcome.status, "connection_required");
  assert.equal(outcome.connection?.connectionKey, "orgo_computer");
  assert.match(outcome.connection?.cardTitle ?? "", /platform setup/i);
});

test("web_research happy path fetches allowlisted page without shell", async () => {
  const { createUser, insertBusinessWithProvisioningJobs, insertAgent, saveProfile } = await import("../store");
  const { composioUserId, tregCustomerTag } = await import("./adapters");
  const { runTool } = await import("./tools");

  process.env.ORGO_API_KEY = "sk_test_research_ok";
  const originalFetch = globalThis.fetch;
  const urls: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    assert.equal(url, "https://example.com/");
    return new Response("<html><body><h1>Hello research</h1><p>Public notes.</p></body></html>", {
      status: 200,
      headers: { "Content-Type": "text/html" },
    });
  }) as typeof fetch;

  try {
    const user = await createUser({ email: "research-ok@cnstrct.local", name: "Ok" });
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
    const bizId = "biz_research_ok";
    const business = await insertBusinessWithProvisioningJobs(
      {
        id: bizId,
        userId: user.id,
        templateId: "home-services",
        name: "Ok",
        slug: "research-ok",
        city: "Austin",
        profileJson: null,
        orgoWorkspaceId: "ws_ok",
        orgoComputerId: "comp_ok",
        composioUserId: composioUserId(bizId),
        tregCustomerTag: tregCustomerTag(bizId),
        provisionStatus: "ready",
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
      tools: ["web_research"],
    });

    const outcome = await runTool(
      "web_research",
      { url: "https://example.com/", query: "notes" },
      { agent, business, city: business.city },
    );
    assert.equal(outcome.status, "done");
    assert.equal(outcome.computer, false);
    assert.match(outcome.output, /Hello research/);
    assert.match(outcome.output, /not a shell command/i);
    assert.match(outcome.output, /not a Marketplace post/i);
    assert.equal(urls.length, 1);
    assert.equal(urls.some((url) => url.includes("orgo.ai")), false);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.ORGO_API_KEY;
  }
});

test("research policy allows allowlisted hosts and asks off allowlist", async () => {
  const { policyFor } = await import("./policy");
  const allowed = await policyFor("user", "web_research", { args: { url: "https://example.com/path" } });
  assert.equal(allowed.decision, "allow");
  const gated = await policyFor("user", "browse_page", { args: { url: "https://not-listed.example.org/" } });
  assert.equal(gated.decision, "ask");
  const missing = await policyFor("user", "web_research", { args: {} });
  assert.equal(missing.decision, "ask");
});