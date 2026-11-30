import { expect, test } from "@playwright/test";

test.describe("landing operational flow section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  test("eyebrow and final step visible after scroll", async ({ page }) => {
    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    await expect(section.getByText("Out of the box", { exact: true })).toBeVisible();
    await expect(section.getByText("First win", { exact: true })).toBeVisible();
  });

  test("desktop serpentine shows five pills and hides stacked list", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    const serpentine = section.locator(".operational-flow-diagram__serpentine");
    const stacked = section.locator(".operational-flow-diagram__stacked");

    await expect(serpentine).toBeVisible();
    await expect(serpentine.locator(".flow-pill")).toHaveCount(5);
    await expect(stacked).toBeHidden();
    await expect(section.getByText("First outreach", { exact: true })).toBeVisible();
    await expect(section.getByText("Fit check")).toHaveCount(0);
  });
});