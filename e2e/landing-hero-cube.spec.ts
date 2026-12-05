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

  test("uses BOTNIST Instrument Serif on cube type", async ({ page }) => {
    const family = await page.evaluate(() => {
      const biz = document.querySelector(".hero-cube-wordmark__biz");
      return biz ? getComputedStyle(biz).fontFamily : "";
    });
    expect(family.toLowerCase()).toContain("instrument serif");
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
    expect(labels?.biz).toBe("biz");
    expect(labels?.os).toBe("OS");
  });

  test("Biz sits left of crease and OS on the right face", async ({ page }) => {
    const sides = await page.evaluate(() => {
      const svg = document.querySelector('[data-testid="hero-cube-wordmark"]');
      const biz = svg?.querySelector(".hero-cube-wordmark__biz");
      const os = svg?.querySelector(".hero-cube-wordmark__os");
      if (!svg || !biz || !os) return null;
      const sb = svg.getBoundingClientRect();
      const creaseX = sb.left + sb.width * 0.5;
      const bizRect = biz.getBoundingClientRect();
      const osRect = os.getBoundingClientRect();
      return {
        bizCenter: bizRect.left + bizRect.width / 2,
        osCenter: osRect.left + osRect.width / 2,
        creaseX,
      };
    });
    expect(sides).not.toBeNull();
    if (!sides) return;
    expect(sides.bizCenter).toBeLessThan(sides.creaseX);
    expect(sides.osCenter).toBeGreaterThan(sides.creaseX - 2);
  });

  test("lead and CTA sit below cube bbox with min gap", async ({ page }) => {
    const metrics = await cubeCopyGap(page);
    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;
    expect(metrics.leadGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
    expect(metrics.btnGap).toBeGreaterThanOrEqual(MIN_HEX_COPY_GAP_PX - 0.5);
  });
});