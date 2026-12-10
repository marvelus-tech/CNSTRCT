#!/usr/bin/env node
/**
 * Overlay authoritative mark eyes on target-orb-and-eyes.png.
 * Output: /opt/cursor/artifacts/grok-orb-curious-proof.png
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GrokBotFace } from "../src/components/grok-bot-face.tsx";
import {
  GROK_MARK_DISC,
  GROK_MARK_VIEWBOX_SIZE,
  GROK_TARGET_ORB_REF_MAP,
  grokMarkEyeSvg,
} from "../src/lib/grok-mark-spec.ts";

const targetRef =
  process.env.GROK_ORB_REF ??
  "/cursor/stores/self/media/grokbot-reference/target-orb-and-eyes.png";
const outPath = "/opt/cursor/artifacts/grok-orb-curious-proof.png";

async function main() {
  const { default: sharp } = await import("sharp");
  mkdirSync(dirname(outPath), { recursive: true });

  const refBuf = await sharp(targetRef).ensureAlpha().toBuffer();
  const { width: refW = 178, height: refH = 204 } = await sharp(refBuf).metadata();
  const { pxCx, pxCy, pxR } = GROK_TARGET_ORB_REF_MAP;
  const overlayPx = Math.round(pxR * 2);
  const viewToRef = (2 * pxR) / GROK_MARK_VIEWBOX_SIZE;
  const overlayLeft = Math.round(pxCx - pxR);
  const overlayTop = Math.round(pxCy - pxR);

  const eyesOverlay = grokMarkEyeSvg();
  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${overlayPx}" height="${overlayPx}" viewBox="0 0 100 100">
      <circle cx="${GROK_MARK_DISC.cx}" cy="${GROK_MARK_DISC.cy}" r="${GROK_MARK_DISC.r}" fill="none" stroke="#ff4081" stroke-width="0.35" opacity="0.55"/>
      ${eyesOverlay}
    </svg>`,
  );

  const faceMarkup = renderToStaticMarkup(
    createElement(GrokBotFace, { size: overlayPx, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  if (!faceMarkup.includes("rotate(25.2 20.845 27.475)")) {
    throw new Error("face render missing left eye rotate");
  }

  const overlayPng = await sharp(overlaySvg).png().toBuffer();
  const refWithCyan = await sharp(refBuf)
    .composite([{ input: overlayPng, left: overlayLeft, top: overlayTop, blend: "over" }])
    .png()
    .toBuffer();

  const inlineGrayDarkTokens = (svg: string) =>
    svg
      .replaceAll("var(--grok-bot-gray-dark-sheen)", "#5c6672")
      .replaceAll("var(--grok-bot-gray-dark-base)", "#101318")
      .replaceAll("var(--grok-bot-gray-dark-rim)", "#040506")
      .replaceAll("var(--grok-bot-gray-dark-highlight)", "#a8b4c0")
      .replaceAll("var(--grok-mark-paper)", "#f6f4ef");

  const extractSvg = (markup: string) => {
    const m = markup.match(/<svg[\s\S]*<\/svg>/);
    if (!m) throw new Error("no svg");
    return Buffer.from(inlineGrayDarkTokens(m[0]));
  };

  const face48Png = await sharp(extractSvg(faceMarkup)).resize(48, 48).png().toBuffer();
  const face96Png = await sharp(extractSvg(faceMarkup)).resize(96, 96).png().toBuffer();

  const col2 = refW + 20;
  const final = await sharp({
    create: {
      width: col2 + refW + 8,
      height: Math.max(refH, 120) + 24,
      channels: 4,
      background: { r: 28, g: 30, b: 34, alpha: 255 },
    },
  })
    .composite([
      { input: refBuf, left: 12, top: 12 },
      { input: refWithCyan, left: 12, top: 12 },
      { input: face48Png, left: col2, top: 28 },
      { input: face96Png, left: col2, top: 82 },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, final);
  console.log("wrote", outPath, { refW, refH, viewToRef, overlayLeft, overlayTop });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});