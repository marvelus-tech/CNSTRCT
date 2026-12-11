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

async function assertNoHorizontalPageOverflow(page: import("@playwright/test").Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollLeft: document.documentElement.scrollLeft,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  expect(metrics.scrollLeft).toBe(0);
}

async function provisionWorkspace(page: import("@playwright/test").Page): Promise<{ businessId: string }> {
  await demoSignIn(page);
  const profileRes = await page.request.put("/api/profile", { data: profilePayload });
  expect(profileRes.ok()).toBeTruthy();
  const businessRes = await page.request.post("/api/business", {
    headers: { "Idempotency-Key": `e2e-dashboard-${Date.now()}` },
    data: {},
  });
  expect(businessRes.ok()).toBeTruthy();
  const body = (await businessRes.json()) as { businessId: string };
  expect(body.businessId).toBeTruthy();
  return { businessId: body.businessId };
}

test.describe("workspace dashboard", () => {
  test("loads Dashboard by default without header KPI strip", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });

    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#workspace-ops-dashboard-tab")).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("workspace-dashboard-panel")).toBeVisible();
    await expect(page.getByTestId("workspace-kpi-strip")).toHaveCount(0);
    await expect(page.getByText("Revenue booked")).toBeVisible();
    await expect(page.getByText("Open pipeline")).toBeVisible();
  });

  test("stage strip switches detail scope", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}#dashboard?stage=pipeline`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("workspace-dashboard-panel")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("#workspace-dashboard-stage-detail")).toContainText("Leads and deal value");

    await page.locator("#workspace-dashboard-stage-revenue").click();
    await expect(page.locator("#workspace-dashboard-stage-revenue")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#workspace-dashboard-stage-detail")).toContainText("Ledger entries and won deals");
  });

  test("uses wider dashboard content width at 1920px viewport", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("workspace-dashboard-panel")).toBeVisible({ timeout: 15_000 });

    const panelWidth = await page.getByTestId("workspace-dashboard-panel").evaluate((el) => el.getBoundingClientRect().width);
    expect(panelWidth).toBeGreaterThan(1100);
  });

  test("icon rail lists dashboard first", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });

    const iconRail = page.getByTestId("workspace-ops-toggle-cluster");
    await expect(iconRail.getByRole("tab")).toHaveCount(5);
    await expect(iconRail).toHaveAttribute("data-active-index", "0");
    await expect(page.locator("#workspace-ops-dashboard-tab")).toHaveClass(/workspace-icon-tab--active/);
  });

  test("has no document horizontal overflow at mobile viewport", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("workspace-dashboard-panel")).toBeVisible({ timeout: 15_000 });
    await assertNoHorizontalPageOverflow(page);
  });
});