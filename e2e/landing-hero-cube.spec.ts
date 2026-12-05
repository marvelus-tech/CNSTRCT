import { expect, test, type Page } from "@playwright/test";

const cubeEnabled = process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK === "1";

const MIN_HEX_COPY_GAP_PX = 8;

async function cubeCopyGap(page: Page) {
  return page.evaluate((minGap) => {
    const cube = document.querySelector('[data-testid="hero-cube-wordmark"]');
    const lead = document.querySelector(".hero-overlap-copy-stack p");
    const button = document.querySelector(".hero-overlap-copy-stack a");
    if (!cube || !lead || !button) {
      return { ok: false as const, reason: "missing cube hero elements" };
    }
    const cb = cube.getBoundingClientRect();
    const lb = lead.getBoundingClientRect();
    const bb = button.getBoundingClientRect();
    const cubeBottom = cb.bottom;
    return {
      ok: true as const,
      leadGap: lb.top - cubeBottom,
      btnGap: bb.top - cubeBottom,
      minGap,
    };
  }, MIN_HEX_COPY_GAP_PX);
}

test.describe("landing hero cube wordmark experiment", () => {
  test.skip(!cubeEnabled, "Set NEXT_PUBLIC_HERO_CUBE_WORDMARK=1 (see test:hero-cube-e2e)");

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  test("uses cube lockup mode on the hero section", async ({ page }) => {
    const mode = await page.getAttribute('section[aria-label="BizOS introduction"]', "data-hero-lockup");
    expect(mode).toBe("cube");
    await expect(page.getByTestId("hero-cube-wordmark")).toHaveCount(1);
  });

  test("reads Biz then OS in document order", async ({ page }) => {
    const labels = await page.evaluate(() => {
      const svg = document.querySelector('[data-testid="hero-cube-wordmark"]');
      if (!svg) return null;
      const biz = svg.querySelector(".hero-cube-wordmark__biz")?.textContent ?? "";
      const os = svg.querySelector(".hero-cube-wordmark__os")?.textContent ?? "";
      return { biz, os };
    });
    expect(labels).not.toBeNull();
    expect(labels?.biz).toBe("Biz");
    expect(labels?.os).toBe("OS");
  });

  test("lead and CTA sit below cube bbox with min gap", async ({ page }) => {
    const metrics = await cubeCopyGap(page);
    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;
    expect(metrics.leadGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
    expect(metrics.btnGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
  });
});