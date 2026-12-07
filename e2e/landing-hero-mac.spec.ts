import { expect, test, type Page } from "@playwright/test";

const macEnabled =
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "1" ||
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "true";

const MIN_HEX_COPY_GAP_PX = 8;
const MAC_PNG = "/hero-mac/biz-os-mini-computer-exact.png";

async function waitForMacHero(page: Page) {
  const lockup = page.getByTestId("hero-mac-lockup");
  await expect(lockup).toHaveAttribute("data-hero-mac-ready", "true", { timeout: 20_000 });
  const img = lockup.locator("img.hero-mac--png");
  await expect(img).toHaveCount(1);
  await expect(img).toHaveAttribute("src", /biz-os-mini-computer-exact/);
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

  test("shows static PNG cutout without hero wordmark text", async ({ page }) => {
    await waitForMacHero(page);
    await expect(page.locator(".hero-overlap-brand")).toHaveCount(0);
    const text = await page.evaluate(() => {
      const root = document.querySelector('[data-testid="hero-mac-lockup"]');
      if (!root) return null;
      const labels = [...root.querySelectorAll("text")].map((n) => n.textContent ?? "");
      const visibleText = (root.textContent ?? "").replace(/\s+/g, "").trim();
      return { labels, visibleText };
    });
    expect(text?.labels.filter((s) => s.trim().length > 0)).toEqual([]);
    expect(text?.visibleText).toBe("");
  });

  test("does not mount WebGL canvas for mac hero", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForMacHero(page);
    await expect(page.getByTestId("hero-mac-lockup").locator("canvas")).toHaveCount(0);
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