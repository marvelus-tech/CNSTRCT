import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3010";
const outDir = process.env.SCREENSHOT_DIR ?? "/cursor/stores/bc-01a1d7b6-44b8-7dfe-b446-1122a48a0db0/media/cmd-center-header-redesign";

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
  const demo = await page.request.post(`${baseURL}/api/auth/demo`);
  if (!demo.ok()) throw new Error(`demo auth failed: ${demo.status()}`);
  const profileRes = await page.request.put(`${baseURL}/api/profile`, { data: profilePayload });
  if (!profileRes.ok()) throw new Error(`profile failed: ${profileRes.status()}`);
  const businessRes = await page.request.post(`${baseURL}/api/business`, {
    headers: { "Idempotency-Key": `screenshot-${Date.now()}` },
    data: {},
  });
  if (!businessRes.ok()) throw new Error(`business failed: ${businessRes.status()}`);
  const body = await businessRes.json();
  return body.businessId;
}

async function capture(viewport, { headerFile, togglesFile }) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport });
  await page.addInitScript(() => localStorage.setItem("cnstrct.workspace.topic-hint.v4", "1"));
  const businessId = await provision(page);
  await page.goto(`${baseURL}/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("workspace-business-identity").waitFor({ timeout: 60_000 });
  await page.getByTestId("workspace-ops-toggle-cluster").waitFor({ timeout: 15_000 });
  await page.locator("#workspace-ops-dashboard-tab").waitFor({ timeout: 15_000 });
  const kpiStrip = page.getByTestId("workspace-kpi-strip");
  if ((await kpiStrip.count()) > 0) {
    throw new Error("workspace-kpi-strip should not appear in the header; metrics live on Dashboard");
  }
  await page.getByTestId("workspace-dashboard-panel").waitFor({ timeout: 60_000 });

  const header = page.locator(".workspace-shell > header");
  await header.screenshot({ path: `${outDir}/${headerFile}` });

  const cluster = page.getByTestId("workspace-ops-toggle-cluster");
  await cluster.screenshot({ path: `${outDir}/${togglesFile}` });

  await browser.close();
}

await capture(
  { width: 1280, height: 900 },
  { headerFile: "after-desktop.png", togglesFile: "toggles-after.png" },
);
await capture(
  { width: 390, height: 844 },
  { headerFile: "after-mobile.png", togglesFile: "toggles-after-mobile.png" },
);

const inspirationPath = `${outDir}/toggles-inspiration-pill.png`;
const afterPath = `${outDir}/toggles-after.png`;
const inspirationB64 = readFileSync(inspirationPath).toString("base64");
const afterB64 = readFileSync(afterPath).toString("base64");
const cmpBrowser = await chromium.launch();
const cmpPage = await cmpBrowser.newPage({ viewport: { width: 920, height: 220 } });
await cmpPage.setContent(`<!doctype html><html><body style="margin:0;background:#e8eaed;font-family:system-ui,sans-serif">
<div style="display:flex;align-items:center;gap:12px;padding:16px">
  <figure style="margin:0;text-align:center"><figcaption style="font-size:11px;color:#555;margin-bottom:6px">Reference</figcaption>
  <img alt="reference" style="height:88px;border-radius:9999px" src="data:image/png;base64,${inspirationB64}"/></figure>
  <figure style="margin:0;text-align:center"><figcaption style="font-size:11px;color:#555;margin-bottom:6px">Implementation</figcaption>
  <img alt="implementation" style="height:88px" src="data:image/png;base64,${afterB64}"/></figure>
</div></body></html>`);
await cmpPage.screenshot({ path: `${outDir}/toggles-comparison.png` });
await cmpBrowser.close();

console.log("saved screenshots to", outDir);