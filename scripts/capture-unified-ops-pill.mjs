import { chromium } from "@playwright/test";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3011";
const outPath =
  process.env.OUT_PATH ??
  "/cursor/stores/bc-01a1d7b6-44b8-7dfe-b446-1122a48a0db0/media/workspace-nav-simplification/unified-pill-with-cog.png";

const profilePayload = {
  interests: "woodworking and neighborhoods",
  skills: "talking to neighbors",
  hasIdea: true,
  ideaText: "a cookie stand",
  space: "corner",
  capital: "none",
  trades: "maybe",
  location: "Austin, TX",
  constraints: "weeknights",
};

async function provision(page) {
  await page.request.post(`${baseURL}/api/auth/demo`);
  await page.request.put(`${baseURL}/api/profile`, { data: profilePayload });
  const businessRes = await page.request.post(`${baseURL}/api/business`, {
    headers: { "Idempotency-Key": `screenshot-unified-pill-${Date.now()}` },
    data: {},
  });
  const body = await businessRes.json();
  return body.businessId;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript(() => localStorage.setItem("cnstrct.workspace.topic-hint.v4", "1"));
const businessId = await provision(page);
await page.goto(`${baseURL}/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
await page.getByTestId("workspace-ops-toggle-cluster").waitFor({ timeout: 60_000 });
const pill = page.getByTestId("workspace-ops-toggle-cluster");
await pill.screenshot({ path: outPath });
await browser.close();
console.log("saved", outPath);