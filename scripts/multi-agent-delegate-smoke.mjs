/**
 * Delegation smoke: demo sign-in → workspace → Bizzie message → task row.
 * Usage: BASE_URL=http://127.0.0.1:3000 node scripts/multi-agent-delegate-smoke.mjs
 */
const BASE_URL = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const POLL_MS = 2000;
const TIMEOUT_MS = 45_000;

const profile = {
  interests: "woodworking",
  skills: "talking to neighbors",
  hasIdea: true,
  ideaText: "a cookie stand",
  space: "corner",
  capital: "none",
  trades: "maybe",
  location: "Austin, TX",
  constraints: "weeknights",
};

function parseSetCookie(setCookie) {
  if (!setCookie) return "";
  const first = setCookie.split(",")[0]?.trim() ?? "";
  return first.split(";")[0] ?? "";
}

async function api(path, { method = "GET", body, cookie, extraHeaders = {} } = {}) {
  const headers = { Accept: "application/json", ...extraHeaders };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json body
  }
  return { ok: res.ok, status: res.status, json, text, headers: res.headers };
}

async function main() {
  const demo = await fetch(`${BASE_URL}/api/auth/demo`, { method: "POST" });
  const cookie = parseSetCookie(demo.headers.get("set-cookie"));
  if (!demo.ok) {
    console.error("FAIL: demo auth HTTP", demo.status);
    process.exit(1);
  }

  const profileRes = await api("/api/profile", { method: "PUT", body: profile, cookie });
  if (!profileRes.ok) {
    console.error("FAIL: profile", profileRes.status, profileRes.text);
    process.exit(1);
  }

  const businessRes = await api("/api/business", {
    method: "POST",
    body: {},
    cookie,
    extraHeaders: { "Idempotency-Key": `smoke-${Date.now()}` },
  });
  if (!businessRes.ok) {
    console.error("FAIL: business", businessRes.status, businessRes.text);
    process.exit(1);
  }
  const businessId = businessRes.json?.businessId;
  if (!businessId) {
    console.error("FAIL: missing businessId");
    process.exit(1);
  }

  const deskRes = await api(`/api/desk?businessId=${encodeURIComponent(businessId)}`, { cookie });
  const orchestrator = deskRes.json?.agents?.find((a) => a.role === "orchestrator");
  if (!orchestrator?.id) {
    console.error("FAIL: no orchestrator");
    process.exit(1);
  }

  const msgRes = await api(`/api/agents/${orchestrator.id}/messages`, {
    method: "POST",
    body: { text: "Find tradies and draft outreach" },
    cookie,
  });
  if (!msgRes.ok) {
    console.error("FAIL: message", msgRes.status, msgRes.text);
    process.exit(1);
  }

  const started = Date.now();
  while (Date.now() - started < TIMEOUT_MS) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    const poll = await api(`/api/desk?businessId=${encodeURIComponent(businessId)}`, { cookie });
    const tasks = poll.json?.tasks ?? [];
    const delegateRow = poll.json?.agents
      ?.find((a) => a.role === "orchestrator")
      ?.rows?.some((row) => row.kind === "tool-call" && row.body?.name === "delegate");
    if (tasks.length > 0 && delegateRow) {
      console.log("OK: delegate path", { tasks: tasks.length, firstStatus: tasks[0]?.status });
      process.exit(0);
    }
  }
  console.error("FAIL: timed out waiting for delegate task");
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});