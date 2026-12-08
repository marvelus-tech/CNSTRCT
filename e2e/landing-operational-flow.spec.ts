import { expect, test } from "@playwright/test";

test.describe("landing operational flow section", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  test("eyebrow and lockup visible after scroll", async ({ page }) => {
    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    await expect(section.getByText("Out of the box", { exact: true })).toBeVisible();
    const lockup = section.getByTestId("operational-flow-lockup");
    await expect(lockup).toBeVisible();

    const mark = lockup.locator(".operational-flow-lockup__hex img");
    await expect(mark).toHaveCount(1);
    await expect(mark).toHaveAttribute("src", /hero-computer\.webp$/);
    await expect(mark).toHaveAttribute("alt", "");
    await expect(mark).toHaveAttribute("aria-hidden", "true");
    await expect(lockup.locator(".operational-flow-lockup__hex svg")).toHaveCount(0);
    await expect(lockup.locator(".landing-computer-mark__screen")).toBeVisible();
  });

  test("typewriter lockup eventually shows a flow step label", async ({ page }) => {
    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    const lockup = section.getByTestId("operational-flow-lockup");
    await expect(lockup).toBeVisible();

    const labelLocator = lockup.locator(".operational-flow-lockup__label");
    await expect
      .poll(
        async () => {
          const text = (await labelLocator.textContent()) ?? "";
          return text.includes("Site goes live") || text.includes("First win");
        },
        { timeout: 15_000 },
      )
      .toBe(true);

    await expect(section.getByText("Fit check")).toHaveCount(0);
  });
});