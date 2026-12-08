#!/usr/bin/env node
/**
 * DEV ONLY — procedural R3F capture. Production hero uses the user art PNG in public/hero-mac/.
 * Render hero Mac model to RGBA PNG via /hero-mac-rgba (WebGL toDataURL + alpha trim).
 *
 * Usage:
 *   HERO_BASE_URL=http://127.0.0.1:3010 node scripts/render-hero-mac-rgba.mjs
 *   node scripts/render-hero-mac-rgba.mjs [output.png]
 */
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outPath =
  process.argv[2] ??
  path.join(repoRoot, "public/hero-mac/biz-os-mini-computer-exact.png");
const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3010";

function resizeHeroPng(inputPath, outputPath, maxWidth) {
  const py = `
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert("RGBA")
w, h = im.size
mw = int(sys.argv[3])
if w > mw:
    nh = max(1, round(h * (mw / w)))
    im = im.resize((mw, nh), Image.Resampling.LANCZOS)
im.save(sys.argv[2], optimize=True)
`;
  const result = spawnSync("python3", ["-c", py, inputPath, outputPath, String(maxWidth)], {
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || "PIL resize failed");
  }
}

function trimAlphaPng(inputPath, outputPath) {
  const py = `
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert("RGBA")
bbox = im.getbbox()
if not bbox:
    raise SystemExit("render has no opaque pixels")
im.crop(bbox).save(sys.argv[2])
`;
  const result = spawnSync("python3", ["-c", py, inputPath, outputPath], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || "PIL alpha trim failed");
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 800, height: 900 },
  deviceScaleFactor: 2,
});
page.setDefaultTimeout(90_000);
await page.goto(`${baseURL}/hero-mac-rgba`, { waitUntil: "load", timeout: 90_000 });
let ready = false;
for (let i = 0; i < 30; i += 1) {
  ready = await page.evaluate(
    () => !!document.querySelector('[data-testid="hero-mac-r3f-capture"] canvas'),
  );
  if (ready) break;
  await page.waitForTimeout(1000);
}
if (!ready) {
  throw new Error("hero-mac-rgba did not mount WebGL canvas in time");
}
await page.waitForTimeout(4000);

const dataUrl = await page.evaluate(async () => {
  const canvas = document.querySelector('[data-testid="hero-mac-r3f-capture"] canvas');
  if (!canvas) throw new Error("missing hero-mac canvas");
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return canvas.toDataURL("image/png");
});
await browser.close();

const b64 = dataUrl.replace(/^data:image\/png;base64,/, "");
const raw = Buffer.from(b64, "base64");
const tmpDir = await mkdtemp(path.join(os.tmpdir(), "hero-mac-render-"));
const rawPath = path.join(tmpDir, "raw.png");
const trimmedPath = path.join(tmpDir, "trimmed.png");
await writeFile(rawPath, raw);
trimAlphaPng(rawPath, trimmedPath);
const resizedPath = path.join(tmpDir, "resized.png");
resizeHeroPng(trimmedPath, resizedPath, 448);
const payload = await readFile(resizedPath);
await rm(tmpDir, { recursive: true, force: true });

await mkdir(path.dirname(path.resolve(outPath)), { recursive: true });
await writeFile(path.resolve(outPath), payload);
console.log(`Wrote ${path.resolve(outPath)} (${payload.length} bytes)`);