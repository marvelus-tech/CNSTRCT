import assert from "node:assert/strict";
import test from "node:test";

import {
  parseResearchUrl,
  researchHostAllowlisted,
  researchUrlNeedsApproval,
  runWebResearch,
} from "./web-research";
import { OWNER_INTEGRATION_CATALOG, buildOwnerIntegrationRows } from "../owner-integrations";

test("allowlist accepts example.com and .gov.au", () => {
  assert.equal(researchHostAllowlisted("example.com"), true);
  assert.equal(researchHostAllowlisted("www.business.gov.au"), true);
  assert.equal(researchHostAllowlisted("not-listed.example.org"), false);
});

test("parseResearchUrl blocks private hosts and non-https", () => {
  assert.equal(parseResearchUrl("http://example.com/").ok, false);
  assert.equal(parseResearchUrl("https://127.0.0.1/").ok, false);
  assert.equal(parseResearchUrl("https://localhost/secret").ok, false);
  assert.equal(parseResearchUrl("https://10.0.0.1/").ok, false);
  assert.equal(parseResearchUrl("https://user:pass@example.com/").ok, false);
  const ok = parseResearchUrl("https://example.com/page");
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.allowlisted, true);
});

test("off-allowlist public hosts need approval", () => {
  assert.equal(researchUrlNeedsApproval("https://example.com/"), false);
  assert.equal(researchUrlNeedsApproval("https://news.example.org/story"), true);
  assert.equal(researchUrlNeedsApproval(""), true);
});

test("runWebResearch extracts text and never follows redirects", async () => {
  const fetched: string[] = [];
  const result = await runWebResearch({
    url: "https://example.com/",
    query: "focus",
    fetchImpl: (async (input: RequestInfo | URL) => {
      fetched.push(String(input));
      return new Response("<html><script>alert(1)</script><body><p>Alpha beta</p></body></html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    }) as typeof fetch,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.match(result.output, /Alpha beta/);
    assert.doesNotMatch(result.output, /alert/);
    assert.match(result.output, /Focus: focus/);
    assert.match(result.output, /Marketplace/);
    assert.equal(result.allowlisted, true);
  }
  assert.deepEqual(fetched, ["https://example.com/"]);
});

test("runWebResearch refuses redirects and blocked hosts", async () => {
  const redirected = await runWebResearch({
    url: "https://example.com/go",
    fetchImpl: (async () =>
      new Response("", { status: 302, headers: { Location: "https://127.0.0.1/" } })) as typeof fetch,
  });
  assert.equal(redirected.ok, false);

  const blocked = await runWebResearch({ url: "https://169.254.169.254/latest/meta-data" });
  assert.equal(blocked.ok, false);
});

test("OWNER_INTEGRATION_CATALOG includes web_research and honest Meta copy", () => {
  const ids = OWNER_INTEGRATION_CATALOG.map((row) => row.id);
  assert.ok(ids.includes("web_research"));
  assert.ok(ids.includes("meta_facebook"));
  const meta = OWNER_INTEGRATION_CATALOG.find((row) => row.id === "meta_facebook")!;
  assert.equal(meta.phase, "coming_soon");
  assert.equal(meta.connectable, false);
  assert.match(meta.mission, /does not automate Marketplace/i);
  assert.doesNotMatch(meta.mission, /\byet\b/i);
  const research = OWNER_INTEGRATION_CATALOG.find((row) => row.id === "web_research")!;
  assert.equal(research.connectable, false);
  assert.doesNotMatch(research.mission, /\bdesk\b/i);
});

test("buildOwnerIntegrationRows maps missing computer to not_connected", () => {
  const rows = buildOwnerIntegrationRows({
    business: {
      id: "biz_1",
      userId: "u1",
      templateId: "home-services",
      name: "Biz",
      slug: "biz",
      city: "Austin",
      createdAt: 1,
      orgoComputerId: null,
      provisionStatus: "pending",
    },
    composioConfigured: false,
    orgoConfigured: true,
    gmailApps: [],
  });
  const research = rows.find((row) => row.id === "web_research");
  assert.equal(research?.state, "not_connected");
  assert.match(research?.summary ?? "", /Marketplace/);
});
