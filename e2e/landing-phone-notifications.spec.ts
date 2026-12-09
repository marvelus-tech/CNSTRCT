import { expect, test } from "@playwright/test";

const HEADLINE = "Run a new business from your phone.";
const NOTIFICATION_TITLES = [
  "12 local shops contacted",
  "Your post is live",
  "Ad spend nudged up",
] as const;

test.describe("landing phone notifications band", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ] as const) {
    test(`${viewport.name}: panel, headline, notifications, and phone outline`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      const section = page.locator("#phone-updates");
      await section.scrollIntoViewIfNeeded();

      await expect(section.locator(".landing-phone-band__panel")).toBeVisible();
      await expect(section.getByRole("heading", { name: HEADLINE })).toBeVisible();

      const titlesFound = await Promise.all(
        NOTIFICATION_TITLES.map(async (title) => (await section.getByText(title).count()) > 0),
      );
      expect(titlesFound.filter(Boolean).length).toBeGreaterThanOrEqual(2);

      await expect(section.getByTestId("phone-notification-outline")).toBeVisible();
    });
  }

  test("reduced motion: static stack without color drift animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 800 });

    const section = page.locator("#phone-updates");
    await section.scrollIntoViewIfNeeded();

    const colorField = section.locator(".landing-phone-band__color-field");
    const animationName = await colorField.evaluate((el) => getComputedStyle(el).animationName);
    expect(animationName === "none" || animationName === "").toBe(true);

    await expect(section.getByText("12 local shops contacted")).toBeVisible();
    await expect(section.getByText("Your post is live")).toBeVisible();
    await expect(section.getByText("Ad spend nudged up")).toBeVisible();
  });
});