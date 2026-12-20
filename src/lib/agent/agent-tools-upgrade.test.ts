import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-tools-"));
delete process.env.ORGO_API_KEY;
delete process.env.TAVILY_API_KEY;

test("web_search is allowed by default in policy", async () => {
  const { policyFor } = await import("./policy");
  const decision = await policyFor("user", "web_search");
  assert.equal(decision.decision, "allow");
});

test("spend stays ask for scout", async () => {
  const { policyFor } = await import("./policy");
  const decision = await policyFor("user", "spend", { businessId: "biz", agentId: "ag" });
  assert.equal(decision.decision, "ask");
});

test("screenshot saves artifact metadata when Orgo mock returns image", async () => {
  const { createUser, saveProfile, getBusiness } = await import("../store");
  const { openDesk } = await import("./provision");
  const { runTool } = await import("./tools");

  process.env.ORGO_API_KEY = "orgo-test";
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/computers/comp_mock")) {
      if (url.endsWith("/screenshot")) {
        return new Response(JSON.stringify({ url: "https://preview.example/shot.png", image: "abc" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ id: "comp_mock", status: "running", name: "desk" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("not found", { status: 404 });
  };

  const user = await createUser({ email: "shot@cnstrct.local", name: "Shot" });
  const profile = {
    userId: user.id,
    interests: "flips",
    skills: "math",
    hasIdea: false,
    ideaText: "",
    space: "corner" as const,
    capital: "none" as const,
    trades: "no" as const,
    location: "Austin, TX",
    constraints: "",
  };
  await saveProfile(profile);
  const desk = await openDesk(user.id, profile, "marketplace-local-flip");
  const { setBusinessOrgoIds } = await import("../store");
  await setBusinessOrgoIds(desk.business.id, { orgoComputerId: "comp_mock" });
  const business = await getBusiness(desk.business.id);
  assert.ok(business?.orgoComputerId);
  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const outcome = await runTool("screenshot", {}, { agent: scout, business: business!, city: business!.city });
  assert.equal(outcome.status, "done");
  assert.match(outcome.output, /Captured the live business computer screen/);

  const { getBusinessArtifact } = await import("../store");
  const artifact = await getBusinessArtifact(desk.business.id, "screenshots/latest.json");
  assert.ok(artifact);
  assert.match(artifact!.content, /comp_mock/);

  delete process.env.ORGO_API_KEY;
  globalThis.fetch = originalFetch;
});

test("cnstrct-search does not emit .example tradie rows", async () => {
  const { execInSandbox } = await import("./sandbox");
  const { createUser, saveProfile } = await import("../store");
  const { openDesk } = await import("./provision");

  const user = await createUser({ email: "dir@cnstrct.local", name: "Dir" });
  const profile = {
    userId: user.id,
    interests: "pipes",
    skills: "calls",
    hasIdea: false,
    ideaText: "",
    space: "corner" as const,
    capital: "none" as const,
    trades: "no" as const,
    location: "Melbourne",
    constraints: "",
  };
  await saveProfile(profile);
  const desk = await openDesk(user.id, profile, "home-services");
  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const result = await execInSandbox(scout.id, 'cnstrct-search tradies --city "Melbourne"', "Melbourne");
  assert.equal(result.exitCode, 0);
  assert.doesNotMatch(result.output, /@\S+\.example\b/);
  assert.doesNotMatch(result.output, /North Loop Plumbing/);
  assert.match(result.output, /web_search/);
});