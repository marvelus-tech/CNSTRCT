#!/usr/bin/env node
/**
 * Capture SVG hero icon at 1024px and optional overlay vs reference (QA).
 *
 * Usage:
 *   HERO_BASE_URL=http://127.0.0.1:3010 node scripts/capture-hero-mac-svg-preview.mjs [out.png] [overlay.png]
 */
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3010";
const out =
  process.argv[2] ??
  "/cursor/stores/self/media/biz-os-mac-hero/hero-mac-svg-preview.png";
const overlayOut = process.argv[3];
const reference =
  process.argv[4] ??
  "/cursor/stores/self/media/biz-os-mac-hero/reference-skeuo-icon-v2.png";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 1180 } });
page.setDefaultTimeout(60_000);
await page.goto(`${baseURL}/hero-mac-svg`, { waitUntil: "load" });
await page.waitForSelector("svg.hero-mac--svg", { state: "attached", timeout: 30_000 });
await page.waitForTimeout(800);
const svg = page.locator('[data-testid="hero-mac-svg-preview"] svg');
const buf = await svg.screenshot({ omitBackground: true });
await browser.close();

const absOut = path.resolve(out);
await mkdir(path.dirname(absOut), { recursive: true });
await writeFile(absOut, buf);
console.log(`Wrote ${absOut}`);

if (overlayOut) {
  const py = `
import sys
from PIL import Image
ref = Image.open(sys.argv[1]).convert("RGBA").resize((1024, 1024), Image.Resampling.LANCZOS)
svg = Image.open(sys.argv[2]).convert("RGBA").resize((1024, 1024), Image.Resampling.LANCZOS)
base = ref.copy()
base = Image.blend(base, svg, 0.5)
base.save(sys.argv[3])
`;
  const absOverlay = path.resolve(overlayOut);
  const res = spawnSync("python3", ["-c", py, reference, absOut, absOverlay], {
    encoding: "utf8",
  });
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout);
    process.exit(res.status ?? 1);
  }
  console.log(`Wrote overlay ${absOverlay}`);
}