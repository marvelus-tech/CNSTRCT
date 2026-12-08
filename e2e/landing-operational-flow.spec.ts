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

  test("computer left edge stays fixed while the title types", async ({ page }) => {
    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    const mark = section.locator(".operational-flow-lockup__hex");
    const typed = section.locator(".operational-flow-lockup__typed");
    await expect(mark).toBeVisible();

    const lefts: number[] = [];
    const texts = new Set<string>();
    const start = Date.now();
    while (Date.now() - start < 6_000) {
      const text = (await typed.textContent()) ?? "";
      const box = await mark.boundingBox();
      if (box) lefts.push(box.x);
      texts.add(text);
      await page.waitForTimeout(40);
    }

    expect(texts.size).toBeGreaterThan(3);
    const min = Math.min(...lefts);
    const max = Math.max(...lefts);
    expect(max - min).toBeLessThan(1);
  });
});
