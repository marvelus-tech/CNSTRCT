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
  test("header ops default to connections; chat drawer toggles", async ({ page }) => {
    const { businessId, businessName } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });

    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("status", { name: "Active model provider" })).toHaveCount(0);

    const businessIdentity = page.getByTestId("workspace-business-identity");
    await expect(businessIdentity).toBeVisible({ timeout: 15_000 });
    await expect(businessIdentity).toContainText(businessName);

    const stage = page.getByTestId("workspace-stage");
    await expect(stage).toBeVisible();
    await expect(stage.locator(".workspace-icon-rail")).toHaveCount(0);

    const iconRail = page.getByRole("tablist", { name: "Workspace" });
    await expect(iconRail).toHaveAttribute("aria-orientation", "horizontal");
    await expect(iconRail.getByRole("tab")).toHaveCount(7);

    const connectionsTab = page.locator("#workspace-ops-connections-tab");
    await expect(connectionsTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("AI model", { exact: true })).toBeVisible();

    await openChatDrawer(page);

    const chatCapsule = page.locator(".workspace-chat-capsule");
    const crewTrigger = page.getByTestId("workspace-orchestrator-crew-trigger");
    await expect(crewTrigger).toBeVisible();
    await expect(crewTrigger).toContainText("Bizzie");
    await expect(crewTrigger).toContainText("Chief of staff · you command; specialists execute");
    await expect(crewTrigger).not.toContainText("Crew");
    await expect(chatCapsule.getByRole("tab", { name: "Mara" })).toHaveCount(0);
    await expect(chatCapsule.getByRole("tab", { name: "Jules" })).toHaveCount(0);
    await expect(crewTrigger).toHaveAttribute("aria-expanded", "false");
    await crewTrigger.click();
    await expect(crewTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(chatCapsule.getByRole("region", { name: "Crew roster" })).toBeVisible();
    await expect(chatCapsule.getByText("Crew", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(crewTrigger).toHaveAttribute("aria-expanded", "false");

    await expect(page.getByTestId("workspace-chat-composer")).toBeVisible();
    const composer = page.getByPlaceholder(/Command .+…/);
    await composer.fill("Hello from e2e");
    await page.getByTestId("workspace-chat-send").click();
    await expect(page.getByText("Hello from e2e")).toBeVisible({ timeout: 15_000 });

    await closeChatDrawer(page);

    await page.getByRole("tab", { name: "Pins", exact: true }).click();
    await expect(page.getByText("Pins your crew maintains")).toBeVisible();
    await expect(page.locator("#workspace-ops-pins-tab")).toHaveAttribute("aria-selected", "true");

    await page.getByRole("tab", { name: "Connections" }).click();
    await expect(connectionsTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Scripted demo replies on this environment.")).toBeVisible();
    await expect(page.getByText("Agent capabilities")).toBeVisible();
    await expect(page.getByText("Agent Mail")).toBeVisible();
    await expect(page.getByText("Agent Pay")).toBeVisible();
    await expect(page.getByText("Agent Phone")).toBeVisible();
    await expect(page.getByText("Owner integrations")).toBeVisible();
    const leadsTab = page.locator("#workspace-ops-leads-tab");
    await leadsTab.click();
    await expect(leadsTab).toHaveAttribute("aria-selected", "true");

    await openChatDrawer(page);
    await expect(page.getByText("Hello from e2e")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#workspace-chat-panel")).toHaveCSS("visibility", "hidden", { timeout: 500 });
    await expect(page.locator("#workspace-chat-fab")).toBeFocused({ timeout: 5_000 });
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
    await expect(approval.getByTestId("workspace-approval-deny")).toBeVisible();
  });

  test("connections tab scrolls the page, not an inner ops panel", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });

    await expect(page.locator("#workspace-ops-connections-tab")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".workspace-shell")).toHaveAttribute("data-workspace-scroll-mode", "page");

    const opsRoot = page.getByTestId("workspace-ops-panel");
    const connectionsPanel = page.locator("#workspace-ops-connections-panel");
    await expect(connectionsPanel).toBeVisible();

    await connectionsPanel.evaluate((el) => {
      const spacer = document.createElement("div");
      spacer.setAttribute("data-testid", "connections-scroll-spacer");
      spacer.style.height = "2400px";
      el.appendChild(spacer);
    });

    const opsOverflowY = await opsRoot.evaluate((el) => getComputedStyle(el).overflowY);
    expect(opsOverflowY).toBe("visible");

    const scrollYBefore = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForFunction(() => window.scrollY > 0);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollYBefore);
    expect(await opsRoot.evaluate((el) => el.scrollTop)).toBe(0);
  });

  test("chat transcript scroll does not move shell header", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace-shell")).toBeVisible({ timeout: 15_000 });
    await openChatDrawer(page);

    const shellHeader = page.locator(".workspace-shell > header");
    await expect(shellHeader).toBeVisible();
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
    const pageScrollY = await page.evaluate(() => window.scrollY);
    expect(pageScrollY).toBe(0);
    expect(headerYAfter).toBe(headerYBefore);
    expect(await transcript.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });

  test("topic hint dismisses to localStorage", async ({ page }) => {
    const { businessId } = await provisionWorkspace(page);
    await page.addInitScript(() => localStorage.removeItem("cnstrct.workspace.topic-hint.v4"));
    await page.goto(`/workspace/${businessId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByText("One thread for this business")).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Dismiss workspace hint/i }).click();
    await expect(page.getByText("One thread for this business")).toHaveCount(0);
    const stored = await page.evaluate(() => localStorage.getItem("cnstrct.workspace.topic-hint.v4"));
    expect(stored).toBe("1");
  });
});