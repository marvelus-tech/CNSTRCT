import { expect, test } from "@playwright/test";

const PROOF_ARTICLE_PATH = "/blog/ai-default-new-business-growth-2026";

test.describe("blog proof chart (relocated from landing)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(PROOF_ARTICLE_PATH, { waitUntil: "networkidle" });
  });

  test("homepage no longer shows proof section", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const section = page.locator(
      'section[aria-label="Enterprise AI adoption and business formation trends"]',
    );
    await expect(section).toHaveCount(0);
  });

  test("endpoint labels in SVG, no below-chart KPI row", async ({ page }) => {
    const section = page.locator('aside[aria-label="Enterprise AI adoption and business formation trends"]');
    await expect(section).toBeVisible();

    const chartSvg = section.locator("figure.proof-chart-figure svg");
    await expect(chartSvg).toBeVisible();

    await expect(chartSvg.getByText("89%", { exact: true })).toBeVisible();
    await expect(chartSvg.getByText("AI adoption (2026)", { exact: true })).toBeVisible();
    await expect(chartSvg.getByText("5.7M", { exact: true })).toBeVisible();
    await expect(chartSvg.getByText("New applications, US (2026)", { exact: true })).toBeVisible();

    const belowChartKpiRow = section.locator(
      'div.grid.grid-cols-2:has(p:text("AI adoption (2026)"))',
    );
    await expect(belowChartKpiRow).toHaveCount(0);
  });

  test("endpoint label blocks have vertical separation on mobile", async ({ page }) => {
    const chartSvg = page.locator("figure.proof-chart-figure svg");
    await expect(chartSvg).toBeVisible();

    const blockGapPx = await chartSvg.evaluate((svg) => {
      const textByLabel = new Map(
        [...svg.querySelectorAll(".proof-chart-endpoint-labels text")].map((node) => [
          node.textContent?.trim() ?? "",
          node as SVGTextElement,
        ]),
      );
      const aiSub = textByLabel.get("AI adoption (2026)");
      const bfsValue = textByLabel.get("5.7M");
      if (!aiSub || !bfsValue) return -1;

      const aiSubBox = aiSub.getBBox();
      const bfsBox = bfsValue.getBBox();
      return bfsBox.y - (aiSubBox.y + aiSubBox.height);
    });

    expect(blockGapPx).toBeGreaterThanOrEqual(24);
  });

  test("endpoint labels align with 2026 dots on mobile", async ({ page }) => {
    const chartSvg = page.locator("figure.proof-chart-figure svg");
    await expect(chartSvg).toBeVisible();

    const alignment = await chartSvg.evaluate((svg) => {
      const circles = [...svg.querySelectorAll("circle")].filter(
        (node) => node.getAttribute("r") === "4",
      );
      if (circles.length < 2) return null;

      const byCy = circles
        .map((node) => Number(node.getAttribute("cy")))
        .sort((a, b) => a - b);
      const aiDotY = byCy[0]!;
      const bfsDotY = byCy[1]!;

      const textByLabel = new Map(
        [...svg.querySelectorAll(".proof-chart-endpoint-labels text")].map((node) => [
          node.textContent?.trim() ?? "",
          node,
        ]),
      );
      const aiSub = textByLabel.get("AI adoption (2026)");
      const bfsValue = textByLabel.get("5.7M");
      if (!aiSub || !bfsValue) return null;

      const aiSubBox = (aiSub as SVGTextElement).getBBox();
      const bfsBox = (bfsValue as SVGTextElement).getBBox();
      const aiSubBottom = aiSubBox.y + aiSubBox.height;
      const bfsTop = bfsBox.y;

      return {
        aiSubBottom,
        aiDotY,
        bfsTop,
        bfsDotY,
        aiBottomDelta: Math.abs(aiSubBottom - aiDotY),
        bfsTopDelta: Math.abs(bfsTop - bfsDotY),
      };
    });

    expect(alignment).not.toBeNull();
    if (!alignment) return;

    expect(alignment.aiBottomDelta).toBeLessThanOrEqual(6);
    expect(alignment.bfsTopDelta).toBeLessThanOrEqual(6);
  });

  test("stats share one visual column with three equal columns on mobile", async ({ page }) => {
    const section = page.locator('aside[aria-label="Enterprise AI adoption and business formation trends"]');
    const visual = section.locator(".proof-strip-visual");
    await expect(visual).toBeVisible();

    const statItems = visual.locator(".proof-strip-visual-stats > li");
    await expect(statItems).toHaveCount(3);

    for (const item of await statItems.all()) {
      const className = (await item.getAttribute("class")) ?? "";
      expect(className).not.toMatch(/col-span-2/);
    }

    const figure = visual.locator("figure.proof-chart-figure");
    const firstStat = statItems.first();
    const [figureBox, statBox] = await Promise.all([
      figure.boundingBox(),
      firstStat.boundingBox(),
    ]);
    expect(figureBox).not.toBeNull();
    expect(statBox).not.toBeNull();
    if (figureBox && statBox) {
      expect(Math.abs(figureBox.x - statBox.x)).toBeLessThanOrEqual(4);
    }
  });
});