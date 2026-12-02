import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-prov-retry-"));
delete process.env.DATABASE_URL;

const profile = {
  userId: "",
  interests: "woodworking",
  skills: "talking",
  hasIdea: false,
  ideaText: "",
  space: "corner" as const,
  capital: "none" as const,
  trades: "maybe" as const,
  location: "Austin, TX",
  constraints: "",
};

function json(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "ERR",
    text: async () => JSON.stringify(body),
  } as Response;
}

test("retry provider outcome leaves job pending with lastError and backoff", async () => {
  const { createUser, getProvisioningJobsForBusiness, saveProfile } = await import("../store");
  const { openDesk } = await import("./provision");
  const { runProvisioningWorkerPass } = await import("./provisioning");
  let computerPosts = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    if (url.endsWith("/workspaces") && method === "GET") {
      return json(200, { workspaces: [] });
    }
    if (url.endsWith("/workspaces") && method === "POST") {
      return json(201, { id: "ws_test", name: "cnstrct-biz", status: "active" });
    }
    if (url.endsWith("/computers") && method === "POST") {
      computerPosts += 1;
      return json(429, { error: "slow down", code: "rate_limited", retry_after: 5 });
    }
    return json(404, { error: "not found" });
  }) as typeof fetch;
  process.env.ORGO_API_KEY = "sk_test_retry_pending_only";
  try {
    const user = await createUser({ email: "retry-pending@cnstrct.local", name: "Retry" });
    const local = { ...profile, userId: user.id };
    await saveProfile(local);
    const desk = await openDesk(user.id, local);
    const workerNow = Date.now();
    const result = await runProvisioningWorkerPass(workerNow);
    assert.ok(result.claimed >= 1);
    assert.ok(computerPosts >= 1);
    const orgo = (await getProvisioningJobsForBusiness(desk.business.id)).find((item) => item.provider === "orgo");
    assert.ok(orgo);
    assert.equal(orgo.status, "pending");
    assert.ok(orgo.lastError);
    assert.ok(orgo.nextAttemptAt >= workerNow + 59_000);
    assert.equal(orgo.attempts, 1);
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.ORGO_API_KEY;
  }
});

test("reclaimExpiredProvisioningJobLeases re-queues stale running rows", async () => {
  const {
    enqueueProvisioningJobs,
    getProvisioningJobsForBusiness,
    reclaimExpiredProvisioningJobLeases,
    updateProvisioningJobResult,
  } = await import("../store");
  const businessId = `biz_${Date.now()}`;
  const now = Date.now();
  await enqueueProvisioningJobs(businessId, [{ provider: "composio", nextAttemptAt: now }]);
  const job = (await getProvisioningJobsForBusiness(businessId)).find((item) => item.provider === "composio");
  assert.ok(job);
  await updateProvisioningJobResult(job.id, {
    status: "running",
    nextAttemptAt: now,
    leasedUntil: now - 1,
    lastError: null,
    attempts: 1,
  });

  const reclaimed = await reclaimExpiredProvisioningJobLeases(now);
  assert.equal(reclaimed, 1);
  const after = (await getProvisioningJobsForBusiness(businessId)).find((item) => item.provider === "composio");
  assert.ok(after);
  assert.equal(after.status, "pending");
  assert.equal(after.leasedUntil, null);
});

test("runProvisioningWorkerPass reclaims expired leases before claiming", async () => {
  const {
    createUser,
    enqueueProvisioningJobs,
    getProvisioningJobsForBusiness,
    saveProfile,
    updateProvisioningJobResult,
  } = await import("../store");
  const { openDesk } = await import("./provision");
  const { runProvisioningWorkerPass } = await import("./provisioning");
  const user = await createUser({ email: "reclaim@cnstrct.local", name: "Reclaim" });
  const local = { ...profile, userId: user.id };
  await saveProfile(local);
  const desk = await openDesk(user.id, local);
  const now = Date.now();
  const composio = (await getProvisioningJobsForBusiness(desk.business.id)).find((item) => item.provider === "composio");
  assert.ok(composio);
  await updateProvisioningJobResult(composio.id, {
    status: "running",
    nextAttemptAt: now,
    leasedUntil: now - 1,
    lastError: null,
    attempts: 0,
  });

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => json(200, {})) as typeof fetch;
  process.env.COMPOSIO_API_KEY = "test";
  process.env.TREG_TOKEN = "t";
  process.env.TREG_ORG_ID = "o";
  try {
    const result = await runProvisioningWorkerPass(now);
    assert.ok(result.claimed >= 1);
    const after = (await getProvisioningJobsForBusiness(desk.business.id)).find((item) => item.provider === "composio");
    assert.ok(after);
    assert.notEqual(after.status, "running");
  } finally {
    globalThis.fetch = originalFetch;
    delete process.env.COMPOSIO_API_KEY;
    delete process.env.TREG_TOKEN;
    delete process.env.TREG_ORG_ID;
  }
});