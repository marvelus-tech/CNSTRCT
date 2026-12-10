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

async function openChatDrawer(page: import("@playwright/test").Page) {
  const fab = page.locator("#workspace-chat-fab");
  await expect(fab).toHaveAttribute("aria-expanded", "false");
  await fab.click();
  await expect(fab).toHaveAttribute("aria-expanded", "true");
  await expect(fab).toBeHidden();
  await expect(page.locator("#workspace-chat-panel")).toHaveAttribute("aria-hidden", "false");
}

async function closeChatDrawer(page: import("@playwright/test").Page) {
  const fab = page.locator("#workspace-chat-fab");
  const drawer = page.locator("#workspace-chat-panel");
  await page.getByRole("button", { name: "Close chat" }).click();
  await expect(fab).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toHaveCSS("visibility", "hidden", { timeout: 500 });
}

test.describe("workspace SI tabs", () => {
  test("dashboard default on ops stage; FAB chat drawer; slim pill", async ({ page }) => {
    const { businessId, businessName } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });

    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#workspace-ops-dashboard-tab")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("workspace-dashboard-panel")).toBeVisible();
    await expect(page.locator("#workspace-chat-fab")).toHaveAttribute("aria-expanded", "false");

    const businessIdentity = page.getByTestId("workspace-business-identity");
    await expect(businessIdentity).toContainText(businessName);

    const iconRail = page.getByTestId("workspace-ops-toggle-cluster");
    await expect(iconRail.getByRole("tab")).toHaveCount(5);
    await expect(iconRail).toHaveAttribute("data-active-index", "0");
    await expect(page.locator("#workspace-ops-dashboard-tab")).toHaveClass(/workspace-icon-tab--active/);

    await openChatDrawer(page);

    const crewTrigger = page.getByTestId("workspace-orchestrator-crew-trigger");
    await expect(crewTrigger).toContainText("Bizzie");
    await expect(page.getByTestId("workspace-chat-section-tabs")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Computers" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Routines" })).toBeVisible();

    await page.getByRole("tab", { name: "Computers" }).click();
    await expect(page.getByText("No agent computer").first()).toBeVisible({ timeout: 10_000 });

    await closeChatDrawer(page);

    await page.getByRole("tab", { name: "Pins", exact: true }).click();
    await expect(page.getByText("Pins your crew maintains")).toBeVisible();
  });

  test("hash connections opens settings; panel query opens chat computers", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}?panel=computers`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#workspace-chat-panel")).toHaveAttribute("aria-hidden", "false");
    await expect(page.getByRole("tab", { name: "Computers", selected: true })).toBeVisible();

    await page.goto(`/workspace/${businessId}#connections`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#workspace-connections-ai-model")).toBeVisible();
    await expect(page.getByTestId("workspace-settings-btn")).toHaveAttribute("aria-selected", "true");
  });

  test("chat surfaces approval actions when a specialist waits for OK", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await openChatDrawer(page);

    const composer = page.getByPlaceholder(/Command .+…/);
    await composer.fill("Find tradies and draft outreach");
    await page.getByTestId("workspace-chat-send").click();

    const approval = page.getByTestId("workspace-approval-card");
    await expect(approval).toBeVisible({ timeout: 90_000 });
    await expect(approval.getByTestId("workspace-approval-allow")).toBeVisible();
  });

  test("settings panel scrolls the page, not an inner ops panel", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toHaveAttribute("data-workspace-scroll-mode", "page");

    await page.getByTestId("workspace-settings-btn").click();
    const settingsPanel = page.locator("#workspace-ops-settings-panel");
    await expect(settingsPanel).toBeVisible({ timeout: 15_000 });
  });

  test("chat transcript scroll does not move shell header", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await openChatDrawer(page);

    const shellHeader = page.locator(".workspace-shell > header");
    const transcript = page.locator(".workspace-chat-transcript");
    await expect(transcript).toBeVisible();

    const headerYBefore = (await shellHeader.boundingBox())?.y ?? 0;
    await transcript.evaluate((el) => {
      const spacer = document.createElement("div");
      spacer.style.height = "2400px";
      el.prepend(spacer);
      el.scrollTop = 400;
    });
    const headerYAfter = (await shellHeader.boundingBox())?.y ?? 0;
    expect(headerYAfter).toBe(headerYBefore);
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