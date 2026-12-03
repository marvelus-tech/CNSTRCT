import { expect, test } from "@playwright/test";

const PRE_BUSINESS_LABEL = "Saving your biz…";

async function demoSignIn(page: import("@playwright/test").Page) {
  const response = await page.request.post("/api/auth/demo");
  expect(response.ok()).toBeTruthy();
}

test.describe("constructing queue splash", () => {
  test.beforeEach(async ({ page }) => {
    await demoSignIn(page);

    await page.route("**/api/business", async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 60_000));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ businessId: "e2e-constructing-business" }),
      });
    });

    await page.route("**/api/businesses/*/provision", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          provisionStatus: "provisioning",
          progress: {
            headline: "Setting up your biz",
            detail: "Agent computers are starting; this usually takes 2–5 minutes. You can open the command center while this finishes.",
            steps: [
              { id: "composio", label: "Team tools", state: "done" },
              { id: "treg", label: "Prospecting", state: "done" },
              { id: "orgo", label: "Agent computers", state: "active" },
            ],
            orgoSubstep: "Agent computers usually take 2–5 minutes",
          },
        }),
      });
    });

    await page.route("**/api/profile", async (route) => {
      if (route.request().method() === "PUT") {
        await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
        return;
      }
      await route.continue();
    });
  });

  test("shows gradient hex and static pre-business queue label", async ({ page }) => {
    await page.goto("/constructing?template=home-services", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".matching-splash-hex")).toBeVisible();
    const slot = page.locator(".constructing-queue-slot");
    await expect(slot).toContainText(PRE_BUSINESS_LABEL);

    await expect
      .poll(
        async () => slot.innerText(),
        { timeout: 4_000, message: "pre-business label should stay fixed until businessId exists" },
      )
      .toBe(PRE_BUSINESS_LABEL);
  });

  test("shows provision step label in queue slot while provisioning", async ({ page }) => {
    await page.route("**/api/business", async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ businessId: "e2e-constructing-business" }),
      });
    });
    await page.goto("/constructing?template=home-services", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("constructing-background-setup")).toHaveCount(0);
    const slot = page.locator(".constructing-queue-slot");
    await expect(slot).toContainText("Agent computers", { timeout: 15_000 });
    await expect(slot).not.toContainText("Orgo");
  });

  test("reduced motion avoids vertical exit animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/constructing?template=home-services", { waitUntil: "domcontentloaded" });

    const hasExitMotion = await page.evaluate(() => {
      const label = document.querySelector(".constructing-queue-label");
      if (!label) return { ok: false as const, reason: "missing label" };
      const styles = getComputedStyle(label);
      return {
        ok: true as const,
        animationName: styles.animationName,
        transform: styles.transform,
      };
    });

    expect(hasExitMotion.ok, hasExitMotion.ok ? "" : hasExitMotion.reason).toBe(true);
    if (!hasExitMotion.ok) return;

    expect(hasExitMotion.animationName).not.toContain("constructing-queue-exit");
  });
});