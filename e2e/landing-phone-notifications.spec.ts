import { expect, test, type Locator } from "@playwright/test";

const HEADLINE = "Run a new business from your phone.";
const NOTIFICATION_TITLES = ["12 shops contacted", "Post is live", "Budget moved"] as const;

async function countOpaqueNotifications(section: Locator) {
  const cards = section.locator(".landing-phone-band__notification");
  const count = await cards.count();
  let visible = 0;
  for (let i = 0; i < count; i += 1) {
    const opacity = await cards.nth(i).evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
    if (opacity > 0.2) visible += 1;
  }
  return visible;
}

test.describe("landing phone notifications band", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ] as const) {
    test(`${viewport.name}: panel, headline, notifications, and half phone outline`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      const section = page.locator("#phone-updates");
      await section.scrollIntoViewIfNeeded();

      await expect(section.locator(".landing-phone-band__panel")).toBeVisible();
      await expect(section.getByRole("heading", { name: HEADLINE })).toBeVisible();

      await expect(section.getByTestId("phone-notification-outline")).toBeVisible();
      await expect(section.locator(".landing-phone-band__stack--live")).toBeVisible();

      const panel = section.locator(".landing-phone-band__panel");
      const device = section.locator(".landing-phone-band__phone-device");
      const [panelBox, deviceBox] = await Promise.all([
        panel.boundingBox(),
        device.boundingBox(),
      ]);
      expect(deviceBox?.height).toBeDefined();
      if (deviceBox?.height) {
        expect(deviceBox.height).toBeLessThan(320);
      }
      if (panelBox && deviceBox) {
        expect(Math.abs(panelBox.y + panelBox.height - (deviceBox.y + deviceBox.height))).toBeLessThan(6);
      }

      const visibleBeforeWait = await countOpaqueNotifications(section);
      expect(visibleBeforeWait).toBeLessThanOrEqual(3);

      await page.waitForTimeout(2_000);

      const visibleAfterWait = await countOpaqueNotifications(section);
      expect(visibleAfterWait).toBeGreaterThanOrEqual(1);
      expect(visibleAfterWait).toBeLessThanOrEqual(3);

      const titlesFound = await Promise.all(
        NOTIFICATION_TITLES.map(async (title) => (await section.getByText(title).count()) > 0),
      );
      expect(titlesFound.filter(Boolean).length).toBeGreaterThanOrEqual(1);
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

    await expect(section.locator(".landing-phone-band__stack--static")).toBeVisible();
    await expect(section.getByText("12 shops contacted")).toBeVisible();
    await expect(section.getByText("Post is live")).toBeVisible();
    await expect(section.getByText("Budget moved")).toBeVisible();
  });
});