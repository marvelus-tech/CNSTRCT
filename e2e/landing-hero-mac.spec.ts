import { expect, test, type Page } from "@playwright/test";

const macEnabled =
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "1" ||
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "true";

const MIN_HEX_COPY_GAP_PX = 8;

async function waitForMacHero(page: Page) {
  const lockup = page.getByTestId("hero-mac-lockup");
  await expect(lockup).toHaveAttribute("data-hero-mac-ready", "true", { timeout: 20_000 });
  const canvas = lockup.locator("canvas");
  const fallback = lockup.locator(".hero-mac--fallback");
  const canvasCount = await canvas.count();
  const fallbackCount = await fallback.count();
  expect(canvasCount + fallbackCount).toBeGreaterThan(0);
}

async function macCopyGap(page: Page) {
  return page.evaluate((minGap) => {
    const mac = document.querySelector('[data-testid="hero-mac-lockup"]');
    const lead = document.querySelector(".hero-overlap-copy-stack p");
    const button = document.querySelector(".hero-overlap-copy-stack a");
    if (!mac || !lead || !button) {
      return { ok: false as const, reason: "missing mac hero elements" };
    }
    const mb = mac.getBoundingClientRect();
    const lb = lead.getBoundingClientRect();
    const bb = button.getBoundingClientRect();
    const macBottom = mb.bottom;
    return {
      ok: true as const,
      leadGap: lb.top - macBottom,
      btnGap: bb.top - macBottom,
      minGap,
    };
  }, MIN_HEX_COPY_GAP_PX);
}

test.describe("landing hero mac lockup experiment", () => {
  test.skip(!macEnabled, "Set NEXT_PUBLIC_HERO_MAC_OS=1 (see test:hero-mac-e2e)");

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  test("uses mac lockup mode on the hero section", async ({ page }) => {
    const mode = await page.getAttribute('section[aria-label="BizOS introduction"]', "data-hero-lockup");
    expect(mode).toBe("mac");
    await expect(page.getByTestId("hero-mac-lockup")).toHaveCount(1);
    await waitForMacHero(page);
  });

  test("screen is blank (no type inside lockup)", async ({ page }) => {
    await waitForMacHero(page);
    const text = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="hero-mac-lockup"]');
      if (!root) return null;
      const labels = [...root.querySelectorAll("text")].map((n) => n.textContent ?? "");
      const visibleText = (root.textContent ?? "").replace(/\s+/g, "").trim();
      return { labels, visibleText };
    });
    expect(text).not.toBeNull();
    expect(text?.labels.filter((s) => s.trim().length > 0)).toEqual([]);
    expect(text?.visibleText).toBe("");
  });

  test("renders WebGL canvas when motion is allowed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForMacHero(page);
    await expect(page.getByTestId("hero-mac-lockup").locator("canvas")).toHaveCount(1);
  });

  test("lead and CTA sit below mac bbox with min gap", async ({ page }) => {
    await waitForMacHero(page);
    const metrics = await macCopyGap(page);
    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;
    expect(metrics.leadGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
    expect(metrics.btnGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
  });
});