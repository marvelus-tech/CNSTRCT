#!/usr/bin/env node
/**
 * Overlay viewBox 0–100 pills on authoritative-eye-ref.jpg at 200px render size.
 * Output: /opt/cursor/artifacts/grok-eye-asymmetric-proof.png
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TILT = 28;
const PILL = {
  outer: { cx: 20, cy: 34, width: 8, height: 15 },
  inner: { cx: 32, cy: 38, width: 8, height: 23 },
};

const refPath =
  process.env.GROK_EYE_REF ??
  "/cursor/stores/self/media/grokbot-reference/authoritative-eye-ref.jpg";
const outPath = "/opt/cursor/artifacts/grok-eye-asymmetric-proof.png";

const root = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(root, "..");

async function main() {
  let sharp;
  try {
    ({ default: sharp } = await import("sharp"));
  } catch {
    console.error("sharp not installed; run pnpm install");
    process.exit(1);
  }

  mkdirSync(dirname(outPath), { recursive: true });

  const refMeta = await sharp(refPath).metadata();
  const refW = refMeta.width ?? 236;
  const refH = refMeta.height ?? 177;

  // Disc bbox in ref (from pixel audit of authoritative JPG)
  const discCx = 148;
  const discCy = 104.5;
  const discR = 71.5;
  const size = 200;
  const scale = size / (2 * discR);

  const svgPills = Object.entries(PILL)
    .map(([key, p]) => {
      return `<g transform="translate(${p.cx} ${p.cy}) rotate(${TILT})">
        <rect x="${-p.width / 2}" y="${-p.height / 2}" width="${p.width}" height="${p.height}" rx="${p.width / 2}"
          fill="none" stroke="#00e5ff" stroke-width="0.5" opacity="0.95"/>
        <circle cx="0" cy="0" r="0.8" fill="#ff4081"/>
      </g>`;
    })
    .join("\n");

  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="none" stroke="#ff4081" stroke-width="0.4" opacity="0.7"/>
      ${svgPills}
    </svg>`,
  );

  const overlayPng = await sharp(overlaySvg).png().toBuffer();

  const refBuf = readFileSync(refPath);
  const refResized = await sharp(refBuf)
    .resize({
      width: Math.round(refW * (size / refH)),
      height: size,
      fit: "inside",
    })
    .png()
    .toBuffer();

  const refMeta2 = await sharp(refResized).metadata();
  const rw = refMeta2.width ?? size;
  const rh = refMeta2.height ?? size;

  // Place overlay so viewBox disc center maps to ref disc center in resized image
  const mapX = (rw / refW) * discCx;
  const mapY = (rh / refH) * discCy;
  const overlayLeft = Math.round(mapX - size / 2);
  const overlayTop = Math.round(mapY - size / 2);

  const canvasW = Math.max(rw, overlayLeft + size);
  const canvasH = Math.max(rh, overlayTop + size);

  const composite = await sharp({
    create: {
      width: canvasW,
      height: canvasH,
      channels: 4,
      background: { r: 32, g: 32, b: 36, alpha: 255 },
    },
  })
    .composite([
      { input: refResized, left: 0, top: 0 },
      { input: overlayPng, left: overlayLeft, top: overlayTop, blend: "over" },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, composite);
  console.log("wrote", outPath, { overlayLeft, overlayTop, scale: scale.toFixed(3) });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});