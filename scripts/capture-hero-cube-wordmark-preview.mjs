#!/usr/bin/env node
/** Large preview on gray card for design review. */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseURL = process.env.HERO_BASE_URL ?? "http://127.0.0.1:3000";
const outArg = process.argv[2];
if (!outArg) process.exit(1);

const outPath = path.resolve(outArg);
await mkdir(path.dirname(outPath), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.goto(`${baseURL}/`, { waitUntil: "networkidle" });
const cube = page.locator('[data-testid="hero-cube-wordmark"]');
await cube.waitFor({ state: "visible" });
await page.evaluate(() => {
  const el = document.querySelector('[data-testid="hero-cube-wordmark"]');
  if (!el) return;
  const wrap = document.createElement("div");
  wrap.style.cssText =
    "display:flex;justify-content:center;align-items:center;min-height:100vh;background:#e8e8e8;padding:48px;";
  const parent = el.parentElement;
  if (parent) {
    parent.replaceWith(wrap);
    wrap.appendChild(el);
    el.style.width = "320px";
    el.style.height = "auto";
  }
});
await page.screenshot({ path: outPath, fullPage: false });
await browser.close();
console.log(`Wrote ${outPath}`);