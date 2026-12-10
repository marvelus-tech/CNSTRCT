import { expect, test } from "@playwright/test";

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

async function demoSignIn(page: import("@playwright/test").Page) {
  const response = await page.request.post("/api/auth/demo");
  expect(response.ok()).toBeTruthy();
}

async function provisionWorkspace(
  page: import("@playwright/test").Page,
): Promise<{ businessId: string; businessName: string }> {
  await demoSignIn(page);
  const profileRes = await page.request.put("/api/profile", { data: profilePayload });
  expect(profileRes.ok()).toBeTruthy();
  const businessRes = await page.request.post("/api/business", {
    headers: { "Idempotency-Key": `e2e-workspace-${Date.now()}` },
    data: {},
  });
  expect(businessRes.ok()).toBeTruthy();
  const body = (await businessRes.json()) as { businessId: string; business?: { name: string } };
  expect(body.businessId).toBeTruthy();
  return { businessId: body.businessId, businessName: body.business?.name ?? "Austin Home Match" };
}

test.describe("workspace SI tabs", () => {
  test("chat is default; slim ops pill and settings cog", async ({ page }) => {
    const { businessId, businessName } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });

    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("workspace-chat-composer")).toBeVisible({ timeout: 15_000 });

    const businessIdentity = page.getByTestId("workspace-business-identity");
    await expect(businessIdentity).toBeVisible();
    await expect(businessIdentity).toContainText(businessName);

    const iconRail = page.getByRole("tablist", { name: "Workspace" });
    await expect(iconRail.getByRole("tab")).toHaveCount(3);
    await expect(page.getByTestId("workspace-settings-btn")).toBeVisible();

    const crewTrigger = page.getByTestId("workspace-orchestrator-crew-trigger");
    await expect(crewTrigger).toBeVisible();
    await expect(crewTrigger).toContainText("Bizzie");

    await page.getByRole("tab", { name: "Pins", exact: true }).click();
    await expect(page.getByText("Pins your crew maintains")).toBeVisible();
    await expect(page.locator("#workspace-ops-pins-tab")).toHaveAttribute("aria-selected", "true");

    await page.getByTestId("workspace-settings-btn").click();
    await expect(page.getByText("AI model", { exact: true })).toBeVisible();
    await expect(page.getByText("Agent capabilities")).toBeVisible();

    const fab = page.locator("#workspace-chat-fab");
    await fab.click();
    await expect(page.getByTestId("workspace-chat-composer")).toBeVisible();
  });

  test("desktop chat is inline; settings opens from hash", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}#connections`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Settings", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("AI model", { exact: true })).toBeVisible();
  });

  test("chat surfaces approval actions when a specialist waits for OK", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("workspace-chat-composer")).toBeVisible();

    const composer = page.getByPlaceholder(/Command .+…/);
    await composer.fill("Find tradies and draft outreach");
    await page.getByTestId("workspace-chat-send").click();

    const approval = page.getByTestId("workspace-approval-card");
    await expect(approval).toBeVisible({ timeout: 90_000 });
    await expect(approval.getByTestId("workspace-approval-allow")).toBeVisible();
    await expect(approval.getByTestId("workspace-approval-deny")).toBeVisible();
  });

  test("settings panel scrolls the page, not an inner ops panel", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}#settings`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator(".workspace-shell")).toHaveAttribute("data-workspace-scroll-mode", "page");

    const opsRoot = page.getByTestId("workspace-ops-panel");
    const settingsPanel = page.locator("#workspace-ops-settings-panel");
    await expect(settingsPanel).toBeVisible();

    await settingsPanel.evaluate((el) => {
      const spacer = document.createElement("div");
      spacer.setAttribute("data-testid", "settings-scroll-spacer");
      spacer.style.height = "2400px";
      el.appendChild(spacer);
    });

    const opsOverflowY = await opsRoot.evaluate((el) => getComputedStyle(el).overflowY);
    expect(opsOverflowY).toBe("visible");

    const scrollYBefore = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForFunction(() => window.scrollY > 0);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollYBefore);
  });

  test("chat transcript scroll does not move shell header", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("workspace-chat-composer")).toBeVisible();

    const shellHeader = page.locator(".workspace-shell > header");
    const transcript = page.locator(".workspace-chat-transcript");
    await expect(transcript).toBeVisible();

    const headerYBefore = (await shellHeader.boundingBox())?.y ?? 0;

    await transcript.evaluate((el) => {
      const spacer = document.createElement("div");
      spacer.setAttribute("data-testid", "scroll-spacer");
      spacer.style.height = "2400px";
      el.prepend(spacer);
      el.scrollTop = 400;
    });

    const headerYAfter = (await shellHeader.boundingBox())?.y ?? 0;
    expect(await transcript.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(headerYAfter).toBe(headerYBefore);
  });

  test("bot infra sheet opens from chat toolbar", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("workspace-bot-infra-open")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("workspace-bot-infra-open").click();
    await expect(page.getByRole("dialog", { name: "Bots and computers" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Routines" })).toBeVisible();
  });

  test("topic hint dismisses to localStorage", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.addInitScript(() => localStorage.removeItem("cnstrct.workspace.topic-hint.v4"));
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByText("One thread for this business")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Dismiss workspace hint/i }).click();
    await expect(page.getByText("One thread for this business")).toHaveCount(0);
  });
});