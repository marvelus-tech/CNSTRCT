#!/usr/bin/env node
/**
 * Capture hero cube wordmark PNG. Requires server at HERO_BASE_URL with NEXT_PUBLIC_HERO_CUBE_WORDMARK=1.
 * Usage: node scripts/capture-hero-cube-wordmark.mjs /path/to/out.png
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3000";
const outArg = process.argv[2];
if (!outArg) {
  console.error("Usage: node scripts/capture-hero-cube-wordmark.mjs <output.png>");
  process.exit(1);
}

const outPath = path.resolve(outArg);
await mkdir(path.dirname(outPath), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
const cube = page.locator('[data-testid="hero-cube-wordmark"]');
await cube.waitFor({ state: "visible", timeout: 15_000 });
await cube.screenshot({ path: outPath });
await browser.close();
console.log(`Wrote ${outPath}`);