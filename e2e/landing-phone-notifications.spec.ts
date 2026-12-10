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

async function expectTitleInsidePhoneScreen(section: Locator, title: string) {
  const screen = section.locator(".landing-phone-band__phone-screen");
  const titleEl = section.getByText(title).first();
  await expect(titleEl).toBeVisible();
  const opacity = await titleEl.evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
  expect(opacity).toBeGreaterThan(0.2);

  const [screenBox, titleBox] = await Promise.all([screen.boundingBox(), titleEl.boundingBox()]);
  expect(screenBox).toBeTruthy();
  expect(titleBox).toBeTruthy();
  if (!screenBox || !titleBox) return;

  expect(titleBox.y).toBeGreaterThanOrEqual(screenBox.y - 1);
  expect(titleBox.y + titleBox.height).toBeLessThanOrEqual(screenBox.y + screenBox.height + 1);
}

async function expectThirdNotificationFullyVisible(section: Locator) {
  const third = section.locator(".landing-phone-band__notification").nth(2);
  await expect(third).toBeVisible();

  const metrics = await third.evaluate((card) => {
    const inner = card.querySelector(".landing-phone-band__notification-inner") as HTMLElement | null;
    const screen = card.closest(".landing-phone-band__phone-screen") as HTMLElement | null;
    const device = card.closest(".landing-phone-band__phone-device") as HTMLElement | null;
    const stack = card.closest(".landing-phone-band__stack--static") as HTMLElement | null;
    if (!inner || !screen || !device) return null;

    const innerRect = inner.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    const deviceRect = device.getBoundingClientRect();
    const text = inner.querySelector(".landing-phone-band__notification-text") as HTMLElement | null;
    const textRect = text?.getBoundingClientRect();

    return {
      stackOverflowPx: stack ? stack.scrollHeight - stack.clientHeight : 0,
      screenClearancePx: Math.round((screenRect.bottom - innerRect.bottom) * 10) / 10,
      deviceClearancePx: Math.round((deviceRect.bottom - innerRect.bottom) * 10) / 10,
      bodyClearancePx: textRect
        ? Math.round((screenRect.bottom - textRect.bottom) * 10) / 10
        : null,
      bodyClamped:
        text !== null &&
        (text.scrollHeight > text.clientHeight + 1 || text.offsetHeight < text.scrollHeight - 1),
    };
  });

  expect(metrics).toBeTruthy();
  expect(metrics!.stackOverflowPx).toBeLessThanOrEqual(1);
  expect(metrics!.screenClearancePx).toBeGreaterThanOrEqual(-1);
  expect(metrics!.screenClearancePx).toBeLessThanOrEqual(10);
  expect(metrics!.deviceClearancePx).toBeGreaterThanOrEqual(-1);
  expect(metrics!.bodyClearancePx).toBeGreaterThanOrEqual(2);
  expect(metrics!.bodyClamped).toBe(false);
}

test.describe("landing phone notifications band", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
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
      await expect(section.locator(".landing-phone-band__crt-screen")).toBeVisible();
      await expect(section.getByTestId("landing-phone-terminal-copy")).toBeVisible();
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
        expect(deviceBox.height).toBeGreaterThan(260);
        expect(deviceBox.height).toBeLessThan(330);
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

  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ] as const) {
    test(`reduced motion ${viewport.name}: static stack and third row inside screen`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/", { waitUntil: "networkidle" });

      const section = page.locator("#phone-updates");
      await section.scrollIntoViewIfNeeded();

      await expect(section.locator(".landing-phone-band__crt-screen")).toBeVisible();

      if (viewport.name === "desktop") {
        const crtScreen = section.locator(".landing-phone-band__crt-screen");
        const animationName = await crtScreen.evaluate((el) => getComputedStyle(el).animationName);
        expect(animationName === "none" || animationName === "").toBe(true);
      }

      await expect(section.getByRole("heading", { name: HEADLINE })).toBeVisible();

      await expect(section.locator(".landing-phone-band__stack--static")).toBeVisible();
      for (const title of NOTIFICATION_TITLES) {
        await expectTitleInsidePhoneScreen(section, title);
      }
      await expectThirdNotificationFullyVisible(section);
    });
  }
});