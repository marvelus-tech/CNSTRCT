#!/usr/bin/env node
/**
 * Capture hero Mac lockup PNG (RGBA: computer mesh + transparent pixels).
 * Requires server at HERO_BASE_URL with NEXT_PUBLIC_HERO_MAC_OS=1.
 * Usage: node scripts/capture-hero-mac-lockup.mjs /path/to/out.png
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3000";
const outArg = process.argv[2];
if (!outArg) {
  console.error("Usage: node scripts/capture-hero-mac-lockup.mjs <output.png>");
  process.exit(1);
}

const outPath = path.resolve(outArg);
await mkdir(path.dirname(outPath), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
const lockup = page.locator('[data-testid="hero-mac-lockup"]');
await lockup.waitFor({ state: "visible", timeout: 15_000 });
await expectReady(page);
const canvas = lockup.locator("canvas");
await canvas.waitFor({ state: "visible", timeout: 15_000 });
await page.waitForTimeout(1200);

const dataUrl = await page.evaluate(async () => {
  const el = document.querySelector('[data-testid="hero-mac-lockup"] canvas');
  if (!(el instanceof HTMLCanvasElement)) return null;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return el.toDataURL("image/png");
});

await browser.close();

if (!dataUrl || !dataUrl.startsWith("data:image/png;base64,")) {
  console.error("Failed to read RGBA PNG from WebGL canvas (toDataURL).");
  process.exit(1);
}

const base64 = dataUrl.slice("data:image/png;base64,".length);
await writeFile(outPath, Buffer.from(base64, "base64"));
console.log(`Wrote ${outPath}`);

async function expectReady(page) {
  await page.waitForFunction(
    () =>
      document.querySelector('[data-testid="hero-mac-lockup"]')?.getAttribute("data-hero-mac-ready") ===
      "true",
    null,
    { timeout: 20_000 },
  );
}