/**
 * Capture nav, hero, and footer for logo spacing review.
 * Usage: node scripts/capture-logo-spacing.mjs <outDir>
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const baseUrl = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3000";
const outDir = process.argv[2];
if (!outDir) {
  console.error("Usage: node scripts/capture-logo-spacing.mjs <outDir>");
  process.exit(1);
}

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

async function captureSet(width) {
  const height = width === 390 ? 844 : 900;
  const suffix = width === 390 ? "mobile" : "desktop";
  await page.setViewportSize({ width, height });
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("header.landing-site-header").screenshot({
    path: path.join(outDir, `nav-${suffix}.png`),
  });
  await page.locator('section[aria-label="BizOS introduction"]').screenshot({
    path: path.join(outDir, `hero-${suffix}.png`),
  });
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.locator("footer").screenshot({
    path: path.join(outDir, `footer-${suffix}.png`),
  });
}

await captureSet(1280);
await captureSet(390);

await browser.close();
console.log(`Saved captures under ${outDir}`);