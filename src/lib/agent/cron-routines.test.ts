import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-cron-isolation-"));
process.env.CNSTRCT_DB = "sqlite";
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;
delete process.env.ORGO_API_KEY;

const quota = () => {
  const error = new Error('Server error (HTTP status 402): {"message":"Your account or project has exceeded the quota. Upgrade your plan to increase limits."}');
  error.name = "DatabaseError";
  return error;
};

test("cron isolates bad routines and businesses and reports database outages", async (t) => {
  const { getDb, closeDb } = await import("./../db");
  const store = await import("../store");
  const { openDesk } = await import("./provision");
  const { GET } = await import("../../app/api/cron/routines/route");
  const provisioning = await import("../../app/api/cron/provisioning/route");

  const db = await getDb();
  const previousSecret = process.env.CRON_SECRET;
  process.env.CRON_SECRET = "test-cron-secret";
  const logs = t.mock.method(console, "error", () => {});
  const request = (authorized = true) =>
    new Request("http://localhost/api/cron/routines", {
      headers: authorized ? { Authorization: "Bearer test-cron-secret" } : {},
    });
  const originalPrepare = db.prepare.bind(db);

  try {
    await db.exec("UPDATE routines SET enabled = 0");
    const desks: Awaited<ReturnType<typeof openDesk>>[] = [];
    for (let i = 0; i < 3; i++) {
      const user = await store.createUser({ email: `cron-isolation-${i}@cnstrct.local`, name: `Owner ${i}` });
      const profile = {
        userId: user.id,
        interests: "woodworking",
        skills: "talking to neighbors",
        hasIdea: false,
        ideaText: "",
        space: "corner" as const,
        capital: "none" as const,
        trades: "maybe" as const,
        location: "Austin, TX",
        constraints: "",
      };
      await store.saveProfile(profile);
      const desk = await openDesk(user.id, profile);
      desks.push(desk);
    }
    await db.exec("UPDATE routines SET enabled = 0");

    const routines = [];
    for (let i = 0; i < desks.length; i++) {
      const agent = desks[i].agents.find((item) => item.role === "orchestrator")!;
      routines.push(await store.insertRoutine({
        agentId: agent.id,
        name: `Isolation ${i}`,
        prompt: "Review today's work.",
        scheduleLabel: "Daily",
        intervalMs: 86_400_000,
        scheduleSpec: null,
        enabled: true,
        nextRunAt: Date.now() - 60_000,
      }));
    }

    assert.equal((await GET(request(false))).status, 401);

    // The second routine fails when scheduling is recorded; the first and third still run.
    await db.exec(`CREATE TRIGGER fail_one_routine BEFORE UPDATE OF last_run_at ON routines
      WHEN OLD.id = '${routines[1].id}'
      BEGIN SELECT RAISE(ABORT, 'test routine failure'); END`);

    let response = await GET(request());
    assert.equal(response.status, 200);
    let body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.partial, true);
    assert.equal(body.checked, 3);
    assert.equal(body.queued, 2);
    assert.equal(body.failed, 1);
    assert.deepEqual(body.failures, [{ routineId: routines[1].id }]);
    assert.equal((await store.getRoutine(routines[1].id))?.lastRunAt, null);
    assert.ok((await store.getRoutine(routines[0].id))?.lastRunAt);
    assert.ok((await store.getRoutine(routines[2].id))?.lastRunAt);

    await db.exec("DROP TRIGGER fail_one_routine");
    response = await GET(request());
    assert.equal(response.status, 200);
    body = await response.json();
    assert.equal(body.queued, 1);
    assert.equal(body.failed, 0);
    assert.equal(body.partial, false);

    // One failed idle-sweep lookup does not prevent checking the other businesses.
    process.env.ORGO_API_KEY = "test-orgo-key";
    for (let i = 0; i < desks.length; i++) {
      await db.prepare("UPDATE businesses SET orgo_computer_id = ? WHERE id = ?")
        .run(`test-computer-${i}`, desks[i].business.id);
    }
    db.prepare = (sql: string) => {
      const statement = originalPrepare(sql);
      return {
        ...statement,
        get: async (...params: unknown[]) => {
          if (sql.includes("MAX(m.created_at)") && params[0] === desks[0].business.id) {
            throw new Error("test idle lookup failure");
          }
          return statement.get(...params);
        },
      };
    };
    response = await GET(request());
    assert.equal(response.status, 200);
    body = await response.json();
    assert.equal(body.orgoIdle.scanned, 3);
    assert.equal(body.orgoIdle.failed, 1);
    assert.equal(body.orgoIdle.skipped.length, 2);
    assert.deepEqual(body.orgoIdle.failures, [{ businessId: desks[0].business.id }]);

    // A database-wide quota error remains visible instead of reporting success.
    let queries = 0;
    db.prepare = (sql: string) => {
      if (sql.includes("FROM routines WHERE enabled = 1")) {
        throw quota();
      }
      queries += 1;
      return originalPrepare(sql);
    };
    response = await GET(request());
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("retry-after"), "3600");
    body = await response.json();
    assert.equal(body.ok, false);
    assert.equal(body.error, "database_quota_exceeded");
    assert.equal(queries, 0);

    // Quota exhaustion in the middle of a run stops further database requests.
    await db.exec("UPDATE businesses SET orgo_computer_id = NULL");
    delete process.env.ORGO_API_KEY;
    await db.prepare("UPDATE routines SET next_run_at = ? WHERE id IN (?, ?, ?)")
      .run(Date.now() - 60_000, ...routines.map((routine) => routine.id));
    let agentQueries = 0;
    db.prepare = (sql: string) => {
      if (sql === "SELECT * FROM agents WHERE id = ?") {
        agentQueries += 1;
        throw quota();
      }
      return originalPrepare(sql);
    };
    response = await GET(request());
    assert.equal(response.status, 503);
    body = await response.json();
    assert.equal(body.error, "database_quota_exceeded");
    assert.equal(body.failed, 3);
    assert.equal(agentQueries, 1);

    // Independent phases still run when the first phase has a non-quota failure.
    process.env.ORGO_API_KEY = "test-orgo-key";
    let idleQueries = 0;
    db.prepare = (sql: string) => {
      if (sql.includes("FROM routines WHERE enabled = 1")) throw new Error("test scheduler failure");
      if (sql.includes("FROM businesses WHERE orgo_computer_id")) idleQueries += 1;
      return originalPrepare(sql);
    };
    response = await GET(request());
    assert.equal(response.status, 503);
    assert.equal(idleQueries, 1);

    db.prepare = () => { throw quota(); };
    const worker = await provisioning.GET(new Request("http://localhost/api/cron/provisioning", {
      headers: { Authorization: "Bearer test-cron-secret" },
    }));
    assert.equal(worker.status, 503);
    assert.deepEqual(await worker.json(), { ok: false, error: "database_quota_exceeded" });
  } finally {
    db.prepare = originalPrepare;
    delete process.env.ORGO_API_KEY;
    if (previousSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previousSecret;
    logs.mock.restore();
    await closeDb();
  }
});
