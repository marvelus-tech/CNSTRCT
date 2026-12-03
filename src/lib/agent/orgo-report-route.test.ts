import assert from "node:assert/strict";
import test from "node:test";

test("orgo agent report route returns 501 with validated stub payload", async () => {
  process.env.CRON_SECRET = "test-cron-secret";
  const { POST } = await import("../../app/api/internal/orgo-agent/report/route");

  const unauthorized = await POST(
    new Request("http://localhost/api/internal/orgo-agent/report", {
      method: "POST",
      body: JSON.stringify({ taskId: "task_x" }),
    }),
  );
  assert.equal(unauthorized.status, 401);

  const bad = await POST(
    new Request("http://localhost/api/internal/orgo-agent/report", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-cron-secret",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ taskId: "task_x" }),
    }),
  );
  assert.equal(bad.status, 400);

  const stub = await POST(
    new Request("http://localhost/api/internal/orgo-agent/report", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-cron-secret",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        taskId: "task_x",
        businessId: "biz_y",
        agentRole: "scout",
        status: "reported",
        summary: "done",
      }),
    }),
  );
  assert.equal(stub.status, 501);
  const json = (await stub.json()) as { implemented: boolean };
  assert.equal(json.implemented, false);
  delete process.env.CRON_SECRET;
});