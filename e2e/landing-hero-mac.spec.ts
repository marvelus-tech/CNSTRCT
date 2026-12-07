import { expect, test, type Page } from "@playwright/test";

const macEnabled =
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "1" ||
  process.env.NEXT_PUBLIC_HERO_MAC_OS === "true";

const MIN_HEX_COPY_GAP_PX = 8;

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
  });

  test("screen is blank (no type inside lockup)", async ({ page }) => {
    const text = await page.evaluate(() => {
      const svg = document.querySelector('[data-testid="hero-mac-lockup"]');
      if (!svg) return null;
      const screen = svg.querySelector(".hero-mac__screen");
      const labels = [...svg.querySelectorAll("text")].map((n) => n.textContent ?? "");
      return { hasScreen: Boolean(screen), labels };
    });
    expect(text).not.toBeNull();
    expect(text?.hasScreen).toBe(true);
    expect(text?.labels.filter((s) => s.trim().length > 0)).toEqual([]);
  });

  test("lead and CTA sit below mac bbox with min gap", async ({ page }) => {
    const metrics = await macCopyGap(page);
    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;
    expect(metrics.leadGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
    expect(metrics.btnGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
  });
});