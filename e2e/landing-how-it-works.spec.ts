import { expect, test } from "@playwright/test";

test.describe("landing how it works step rhythm", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
  });

  test("mobile vertical order: 01 copy, solo hex, 02 copy, cluster", async ({ page }) => {
    const order = await page.evaluate(() => {
      const section = document.querySelector('section[aria-label="How BizOS works"]');
      if (!section) {
        return { ok: false as const, reason: "missing how-it-works section" };
      }

      const stepTitles = Array.from(section.querySelectorAll(".how-step-title")).map((el) =>
        (el.textContent ?? "").trim(),
      );
      const hex = section.querySelector(".how-step-hex-solo__mark");
      const cluster = section.querySelector(".founding-team-cluster");
      const titles = Array.from(section.querySelectorAll(".how-step-title"));

      if (stepTitles.length !== 2 || !hex || !cluster || titles.length !== 2) {
        return { ok: false as const, reason: "missing step copy or visuals" };
      }

      const y = (el: Element) => el.getBoundingClientRect().top;
      const title01 = titles[0]!;
      const title02 = titles[1]!;

      return {
        ok: true as const,
        stepTitles,
        y01: y(title01),
        yHex: y(hex),
        y02: y(title02),
        yCluster: y(cluster),
      };
    });

    expect(order.ok, order.ok ? "" : order.reason).toBe(true);
    if (!order.ok) return;

    expect(order.stepTitles).toEqual(["Custom Business", "Start your business"]);
    expect(order.y01).toBeLessThan(order.yHex);
    expect(order.yHex).toBeLessThan(order.y02);
    expect(order.y02).toBeLessThan(order.yCluster);
    await expect(page.locator(".how-step-index")).toHaveCount(0);

    const soloMark = page.locator(".how-step-hex-solo__mark img");
    await expect(soloMark).toHaveCount(1);
    await expect(soloMark).toHaveAttribute("src", /hero-computer\.webp$/);
    await expect(soloMark).toHaveAttribute("alt", "");
    await expect(page.locator(".how-step-hex-solo__mark svg")).toHaveCount(0);
    await expect(page.locator(".how-step-hex-solo .landing-computer-mark__screen")).toHaveCount(0);

    const clusterMark = page.locator(".founding-team-cluster__hex img");
    await expect(clusterMark).toHaveCount(1);
    await expect(clusterMark).toHaveAttribute("src", /hero-computer\.webp$/);
    await expect(clusterMark).toHaveAttribute("alt", "");
    await expect(clusterMark).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".founding-team-cluster__hex svg")).toHaveCount(0);
    await expect(page.locator(".founding-team-cluster .landing-computer-mark__screen")).toHaveCount(0);
  });
});

test.describe("landing how it works desktop proximity", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("computers sit one column gap from their copy and do not bob", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('section[aria-label="How BizOS works"]').scrollIntoViewIfNeeded();

    const metrics = await page.evaluate(() => {
      const section = document.querySelector('section[aria-label="How BizOS works"]');
      if (!section) return { ok: false as const, reason: "missing section" };

      const row = (title: string) => {
        const heading = [...section.querySelectorAll(".how-step-title")].find(
          (el) => (el.textContent ?? "").trim() === title,
        );
        const item = heading?.closest("li");
        if (!heading || !item) return null;
        const copy = heading.parentElement;
        const solo = item.querySelector(".how-step-hex-solo");
        const cluster = item.querySelector(".founding-team-cluster");
        const visual = solo ?? cluster;
        if (!copy || !visual) return null;
        const copyBox = copy.getBoundingClientRect();
        const visualBox = visual.getBoundingClientRect();
        const gap =
          visualBox.left >= copyBox.right
            ? visualBox.left - copyBox.right
            : copyBox.left - visualBox.right;
        const motion = (el: Element | null) => {
          if (!el) return null;
          const style = getComputedStyle(el);
          return {
            name: style.animationName,
            iteration: style.animationIterationCount,
            transform: style.transform,
          };
        };
        return {
          gap,
          sameRow: Math.abs(copyBox.top - visualBox.top) < Math.max(copyBox.height, visualBox.height),
          visualLeftOfCopy: visualBox.right <= copyBox.left + 1,
          motion: motion(visual),
        };
      };

      const bots = [...section.querySelectorAll(".founding-team-cluster__bot")].map((el) => {
        const style = getComputedStyle(el);
        return {
          name: style.animationName,
          iteration: style.animationIterationCount,
        };
      });

      return {
        ok: true as const,
        indexes: section.querySelectorAll(".how-step-index").length,
        stepOne: row("Custom Business"),
        stepTwo: row("Start your business"),
        bots,
      };
    });

    expect(metrics.ok, metrics.ok ? "" : metrics.reason).toBe(true);
    if (!metrics.ok) return;

    expect(metrics.indexes).toBe(0);
    expect(metrics.stepOne).not.toBeNull();
    expect(metrics.stepTwo).not.toBeNull();
    if (!metrics.stepOne || !metrics.stepTwo) return;

    expect(metrics.stepOne.visualLeftOfCopy, "solo computer stays left of its copy").toBe(true);
    expect(metrics.stepOne.sameRow).toBe(true);
    expect(metrics.stepOne.gap).toBeGreaterThan(8);
    expect(metrics.stepOne.gap).toBeLessThan(40);
    expect(metrics.stepOne.motion?.iteration).not.toBe("infinite");

    expect(metrics.stepTwo.visualLeftOfCopy, "cluster stays right of its copy").toBe(false);
    expect(metrics.stepTwo.sameRow).toBe(true);
    expect(metrics.stepTwo.gap).toBeGreaterThan(8);
    expect(metrics.stepTwo.gap).toBeLessThan(40);
    expect(metrics.stepTwo.motion?.iteration).not.toBe("infinite");

    expect(metrics.bots).toHaveLength(3);
    for (const bot of metrics.bots) {
      expect(bot.name).toContain("founding-team-bot-drift");
      expect(bot.iteration).toBe("infinite");
    }
  });
});