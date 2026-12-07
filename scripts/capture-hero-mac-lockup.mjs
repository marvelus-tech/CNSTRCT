#!/usr/bin/env node
/**
 * Capture hero Mac lockup PNG. Requires server at HERO_BASE_URL with NEXT_PUBLIC_HERO_MAC_OS=1.
 * Usage: node scripts/capture-hero-mac-lockup.mjs /path/to/out.png
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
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
await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
const mac = page.locator('[data-testid="hero-mac-lockup"]');
await mac.waitFor({ state: "visible", timeout: 15_000 });
await mac.screenshot({ path: outPath });
await browser.close();
console.log(`Wrote ${outPath}`);