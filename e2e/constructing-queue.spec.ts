import { expect, test } from "@playwright/test";

const FIRST_LABEL = "Blueprint from your answers";
const SECOND_LABEL_HOME = "Public site and lead form";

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

    await page.route("**/api/profile", async (route) => {
      if (route.request().method() === "PUT") {
        await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
        return;
      }
      await route.continue();
    });
  });

  test("shows gradient hex and rotates queue labels", async ({ page }) => {
    await page.goto("/constructing?template=home-services", { waitUntil: "domcontentloaded" });

    await expect(page.locator(".matching-splash-hex")).toBeVisible();
    const slot = page.locator(".constructing-queue-slot");
    await expect(slot).toContainText(FIRST_LABEL);

    await expect
      .poll(
        async () => slot.innerText(),
        { timeout: 8_000, message: "queue label should advance within one carousel cycle" },
      )
      .not.toBe(FIRST_LABEL);

    const later = await slot.innerText();
    expect([SECOND_LABEL_HOME, FIRST_LABEL]).toContain(later.trim());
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