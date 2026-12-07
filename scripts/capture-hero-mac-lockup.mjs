#!/usr/bin/env node
/**
 * Copy or capture hero Mac PNG assets (RGBA computer cutout).
 * With static PNG hero, copies public asset to store paths; optional live screenshot.
 *
 * Usage:
 *   node scripts/capture-hero-mac-lockup.mjs <out.png> [more.png ...]
 */
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePng = path.join(repoRoot, "public/hero-mac/biz-os-mini-computer-exact.png");
const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3000";
const outPaths = process.argv.slice(2);
if (!outPaths.length) {
  console.error("Usage: node scripts/capture-hero-mac-lockup.mjs <out.png> [more.png ...]");
  process.exit(1);
}

let payload;
try {
  payload = await readFile(sourcePng);
} catch {
  payload = await captureFromPage();
}

for (const out of outPaths) {
  const abs = path.resolve(out);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, payload);
  console.log(`Wrote ${abs}`);
}

async function captureFromPage() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
  const lockup = page.locator('[data-testid="hero-mac-lockup"]');
  await lockup.waitFor({ state: "visible", timeout: 15_000 });
  await page.waitForTimeout(800);
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "hero-mac-cap-"));
  const rawPath = path.join(tmpDir, "raw.png");
  await lockup.screenshot({ path: rawPath, omitBackground: true });
  await browser.close();
  const trimmedPath = path.join(tmpDir, "trimmed.png");
  trimAlphaPng(rawPath, trimmedPath);
  const buf = await readFile(trimmedPath);
  await rm(tmpDir, { recursive: true, force: true });
  return buf;
}

function trimAlphaPng(inputPath, outputPath) {
  const py = `
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert("RGBA")
bbox = im.getbbox()
if not bbox:
    raise SystemExit("capture has no opaque pixels")
im.crop(bbox).save(sys.argv[2])
`;
  const result = spawnSync("python3", ["-c", py, inputPath, outputPath], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || "PIL alpha trim failed");
  }
}