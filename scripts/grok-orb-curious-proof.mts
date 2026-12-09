#!/usr/bin/env node
/**
 * Overlay resting pills (same path as GrokBotFace) on target-orb-and-eyes.png.
 * Output: /opt/cursor/artifacts/grok-orb-curious-proof.png
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_HEIGHT_REST,
  GROK_EYE_TILT_DEG,
  GROK_TARGET_ORB_REF_MAP,
  GrokBotFace,
  grokRestingEyeSvg,
} from "../src/components/grok-bot-face.tsx";

const targetRef =
  process.env.GROK_ORB_REF ??
  "/cursor/stores/self/media/grokbot-reference/target-orb-and-eyes.png";
const outPath = "/opt/cursor/artifacts/grok-orb-curious-proof.png";

const inlineGrayDarkTokens = (svg: string) =>
  svg
    .replaceAll("var(--grok-bot-gray-dark-sheen)", "#464f59")
    .replaceAll("var(--grok-bot-gray-dark-base)", "#1c2026")
    .replaceAll("var(--grok-bot-gray-dark-rim)", "#0e1014")
    .replaceAll("var(--grok-bot-gray-dark-highlight)", "#7a8694");

function extractSvg(markup: string) {
  const m = markup.match(/<svg[\s\S]*<\/svg>/);
  if (!m) throw new Error("no svg in markup");
  return inlineGrayDarkTokens(m[0]);
}

async function main() {
  const { default: sharp } = await import("sharp");
  mkdirSync(dirname(outPath), { recursive: true });

  const refBuf = await sharp(targetRef).ensureAlpha().toBuffer();
  const { width: refW = 178, height: refH = 204 } = await sharp(refBuf).metadata();
  const { pxCx, pxCy, pxR } = GROK_TARGET_ORB_REF_MAP;
  const overlayPx = Math.round(pxR * 2);

  const faceMarkup = renderToStaticMarkup(
    createElement(GrokBotFace, { size: overlayPx, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  if (!faceMarkup.includes(`rotate(${GROK_EYE_TILT_DEG})`)) {
    throw new Error("GrokBotFace render missing expected tilt");
  }
  const eyesOverlay = grokRestingEyeSvg();
  if (!eyesOverlay.includes(`height="${GROK_EYE_HEIGHT_REST}"`)) {
    throw new Error("grokRestingEyeSvg height mismatch");
  }

  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${overlayPx}" height="${overlayPx}" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="none" stroke="#ff4081" stroke-width="0.35" opacity="0.55"/>
      ${eyesOverlay}
    </svg>`,
  );

  const overlayPng = await sharp(overlaySvg).png().toBuffer();
  const overlayLeft = Math.round(pxCx - pxR);
  const overlayTop = Math.round(pxCy - pxR);

  const refWithCyan = await sharp(refBuf)
    .composite([{ input: overlayPng, left: overlayLeft, top: overlayTop, blend: "over" }])
    .png()
    .toBuffer();

  const face48Markup = renderToStaticMarkup(
    createElement(GrokBotFace, { size: 96, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  const face48Png = await sharp(Buffer.from(extractSvg(face48Markup))).resize(48, 48).png().toBuffer();
  const face96Png = await sharp(Buffer.from(extractSvg(face48Markup))).resize(96, 96).png().toBuffer();

  const panelW = Math.max(refW, 96) + 24;
  const panelH = Math.max(refH, 120) + 24;
  const col2 = refW + 20;

  const final = await sharp({
    create: {
      width: panelW + col2 + 8,
      height: panelH,
      channels: 4,
      background: { r: 28, g: 30, b: 34, alpha: 255 },
    },
  })
    .composite([
      { input: refBuf, left: 12, top: 12 },
      { input: refWithCyan, left: 12, top: 12 },
      { input: face48Png, left: col2, top: 28 },
      { input: face96Png, left: col2, top: 82 },
      {
        input: Buffer.from(
          `<svg width="180" height="36" xmlns="http://www.w3.org/2000/svg">
            <text x="0" y="12" fill="#9aa" font-family="sans-serif" font-size="10">ref + cyan (render path)</text>
            <text x="0" y="26" fill="#9aa" font-family="sans-serif" font-size="10">48px / 96px gray-dark</text>
          </svg>`,
        ),
        left: col2,
        top: 10,
      },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, final);
  console.log("wrote", outPath, {
    refW,
    refH,
    tilt: GROK_EYE_TILT_DEG,
    height: GROK_EYE_HEIGHT_REST,
    overlayPx,
    overlayLeft,
    overlayTop,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});