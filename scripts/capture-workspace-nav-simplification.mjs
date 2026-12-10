import { chromium } from "@playwright/test";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3011";
const outDir =
  process.env.SCREENSHOT_DIR ??
  "/cursor/stores/bc-01a1d7b6-44b8-7dfe-b446-1122a48a0db0/media/workspace-nav-simplification";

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
    headers: { "Idempotency-Key": `screenshot-nav-${Date.now()}` },
    data: {},
  });
  if (!businessRes.ok()) throw new Error(`business failed: ${businessRes.status()}`);
  const body = await businessRes.json();
  return body.businessId;
}

for (let i = 0; i < 30; i++) {
  try {
    const res = await fetch(`${baseURL}/api/auth/status`);
    if (res.ok) break;
  } catch {
    /* wait */
  }
  await new Promise((r) => setTimeout(r, 1000));
}

const browser = await chromium.launch();

async function capture(viewport, path, setup) {
  const page = await browser.newPage({ viewport });
  await page.addInitScript(() => localStorage.setItem("cnstrct.workspace.topic-hint.v4", "1"));
  const businessId = await provision(page);
  await page.goto(`${baseURL}/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("workspace-settings-btn").waitFor({ timeout: 60_000 });
  if (setup) await setup(page);
  await page.screenshot({ path: `${outDir}/${path}`, fullPage: true });
  await page.close();
}

await capture({ width: 1280, height: 900 }, "desktop-chat-default.png");
await capture({ width: 390, height: 844 }, "mobile-chat-default.png");

await capture({ width: 1280, height: 900 }, "desktop-settings.png", async (page) => {
  /* already on settings */
});

await capture({ width: 1280, height: 900 }, "desktop-chat-computers-tab.png", async (page) => {
  await page.locator("#workspace-chat-fab").click();
  await page.getByRole("tab", { name: "Computers" }).click();
  await page.getByTestId("workspace-chat-section-tabs").waitFor();
});

await browser.close();
console.log("saved screenshots to", outDir);