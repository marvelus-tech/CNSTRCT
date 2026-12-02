import assert from "node:assert/strict";
import test from "node:test";

import { createUser, getBusiness, saveProfile, setBusinessOrgoIds } from "../store";

const profile = {
  interests: "ops",
  skills: "test",
  hasIdea: false,
  ideaText: "",
  space: "spare-room" as const,
  capital: "under-100" as const,
  trades: "no" as const,
  location: "Melbourne",
  constraints: "",
};

test("deprovisionOrgoForBusiness deletes cnstrct workspace desk and workspace when empty", async () => {
  const previous = globalThis.fetch;
  const calls: string[] = [];
  process.env.ORGO_API_KEY = "sk_test_deprovision";
  try {
    const { openDesk } = await import("./provision");
    const { deprovisionOrgoForBusiness } = await import("./deprovision-orgo");
    const user = await createUser({ email: "deprov@cnstrct.local", name: "Deprov" });
    await saveProfile({ ...profile, userId: user.id });
    const { business } = await openDesk(user.id, { ...profile, userId: user.id });
    const bizId = business.id;
    const wsName = `cnstrct-${bizId}`;
    await setBusinessOrgoIds(bizId, { orgoWorkspaceId: "ws_deprov", orgoComputerId: "comp_desk_1" });

    let workspaceLists = 0;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      calls.push(`${method} ${url}`);
      if (url.endsWith("/workspaces") && method === "GET") {
        workspaceLists += 1;
        const desktops = workspaceLists === 1 ? [{ id: "comp_desk_1", name: "desk" }] : [];
        return {
          ok: true,
          status: 200,
          statusText: "OK",
          text: async () => JSON.stringify({ workspaces: [{ id: "ws_deprov", name: wsName, desktops }] }),
        } as Response;
      }
      if (url.includes("/computers/comp_desk_1") && method === "DELETE") {
        return { ok: true, status: 200, statusText: "OK", text: async () => JSON.stringify({ success: true }) } as Response;
      }
      if (url.includes("/workspaces/ws_deprov") && method === "DELETE") {
        return { ok: true, status: 200, statusText: "OK", text: async () => JSON.stringify({ success: true }) } as Response;
      }
      return { ok: false, status: 500, statusText: "ERR", text: async () => "{}" } as Response;
    }) as typeof fetch;

    const outcome = await deprovisionOrgoForBusiness(bizId);
    assert.equal(outcome.ok, true);
    assert.deepEqual(outcome.computerIds, ["comp_desk_1"]);
    assert.equal(outcome.warnings.length, 0);
    assert.ok(calls.some((c) => c.includes("DELETE") && c.includes("comp_desk_1")));
    assert.ok(calls.some((c) => c.includes("DELETE") && c.includes("ws_deprov")));
    assert.ok(await getBusiness(bizId));
  } finally {
    globalThis.fetch = previous;
    delete process.env.ORGO_API_KEY;
  }
});

test("deprovisionOrgoForBusiness skips workspace when name does not match cnstrct id", async () => {
  const previous = globalThis.fetch;
  process.env.ORGO_API_KEY = "sk_test_deprovision";
  try {
    const { deprovisionOrgoForBusiness } = await import("./deprovision-orgo");
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.endsWith("/workspaces") && method === "GET") {
        return {
          ok: true,
          status: 200,
          statusText: "OK",
          text: async () =>
            JSON.stringify({
              workspaces: [{ id: "ws_penlopi", name: "Penlopi", desktops: [{ id: "comp_penlopi", name: "desk" }] }],
            }),
        } as Response;
      }
      return { ok: false, status: 500, statusText: "ERR", text: async () => "{}" } as Response;
    }) as typeof fetch;

    const outcome = await deprovisionOrgoForBusiness("biz_nopenlopi");
    assert.equal(outcome.ok, true);
    assert.deepEqual(outcome.computerIds, []);
    assert.equal(outcome.warnings.length, 0);
  } finally {
    globalThis.fetch = previous;
    delete process.env.ORGO_API_KEY;
  }
});

test("deprovisionOrgoForBusiness warns but succeeds when computer delete fails", async () => {
  const previous = globalThis.fetch;
  process.env.ORGO_API_KEY = "sk_test_deprovision";
  try {
    const user = await createUser({ email: "deprov-fail@cnstrct.local", name: "Fail" });
    await saveProfile({ ...profile, userId: user.id });
    const { openDesk } = await import("./provision");
    const { business } = await openDesk(user.id, { ...profile, userId: user.id });
    await setBusinessOrgoIds(business.id, { orgoWorkspaceId: "ws_x", orgoComputerId: "comp_fail" });
    const { deprovisionOrgoForBusiness } = await import("./deprovision-orgo");

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.endsWith("/workspaces") && method === "GET") {
        return {
          ok: true,
          status: 200,
          statusText: "OK",
          text: async () =>
            JSON.stringify({
              workspaces: [
                { id: "ws_x", name: `cnstrct-${business.id}`, desktops: [{ id: "comp_fail", name: "desk" }] },
              ],
            }),
        } as Response;
      }
      if (method === "DELETE" && url.includes("comp_fail")) {
        return { ok: false, status: 500, statusText: "ERR", text: async () => JSON.stringify({ error: "nope" }) } as Response;
      }
      return { ok: true, status: 200, statusText: "OK", text: async () => "{}" } as Response;
    }) as typeof fetch;

    const outcome = await deprovisionOrgoForBusiness(business.id);
    assert.equal(outcome.ok, true);
    assert.deepEqual(outcome.computerIds, []);
    assert.equal(outcome.warnings.length, 1);
    assert.match(outcome.warnings[0] ?? "", /comp_fail/i);
  } finally {
    globalThis.fetch = previous;
    delete process.env.ORGO_API_KEY;
  }
});