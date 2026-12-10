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
    // CRT wash is decorative inside aria-hidden wheel stage; assert presence, not visibility.
    await expect(lockup.locator(".landing-computer-mark__screen")).toHaveCount(1);
  });

  test("wheel lockup eventually shows a focal acquisition step on the ring", async ({ page }) => {
    const section = page.locator("#operational-flow");
    await section.scrollIntoViewIfNeeded();

    const lockup = section.getByTestId("operational-flow-lockup");
    await expect(lockup).toBeVisible();

    await expect(lockup.getByTestId("operational-flow-wheel-rotor")).toHaveCount(1);

    const focal = lockup.getByTestId("operational-flow-wheel-focal");
    await expect
      .poll(
        async () => {
          const text = (await focal.textContent()) ?? "";
          return text.includes("Site goes live") || text.includes("First win");
        },
        { timeout: 15_000 },
      )
      .toBe(true);

    await expect(lockup.locator(".operational-flow-wheel__label--focal")).toHaveCount(1);

    await expect(
      lockup.locator(".operational-flow-wheel__spin-field .operational-flow-wheel__label"),
    ).toHaveCount(16);

    const clipApplied = await lockup.evaluate(() => {
      const field = document.querySelector(".operational-flow-wheel__spin-field");
      const stage = document.querySelector(".operational-flow-wheel__stage");
      const clip = getComputedStyle(field!).clipPath;
      const varLeft =
        (stage as HTMLElement | null)?.style.getPropertyValue("--wheel-clip-left") ?? "";
      return clip !== "none" && varLeft.endsWith("px");
    });
    expect(clipApplied).toBe(true);
  });
});