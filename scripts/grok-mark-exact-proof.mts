#!/usr/bin/env node
/** Output: /opt/cursor/artifacts/grok-mark-exact-proof.png */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GrokBotFace } from "../src/components/grok-bot-face.tsx";
import { GrokHeroDecal } from "../src/components/grok-hero-decal.tsx";
import {
  GROK_MARK_DISC,
  GROK_TARGET_ORB_REF_MAP,
  grokMarkEyeSvg,
} from "../src/lib/grok-mark-spec.ts";

const targetRef =
  process.env.GROK_ORB_REF ??
  "/cursor/stores/self/media/grokbot-reference/target-orb-and-eyes.png";
const wrongRef =
  "/cursor/stores/self/media/grokbot-reference/prod-post-210-detail.png";
const outPath = "/opt/cursor/artifacts/grok-mark-exact-proof.png";

async function main() {
  const { default: sharp } = await import("sharp");
  mkdirSync(dirname(outPath), { recursive: true });

  const { pxCx, pxCy, pxR } = GROK_TARGET_ORB_REF_MAP;
  const overlayPx = Math.round(pxR * 2);

  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${overlayPx}" height="${overlayPx}" viewBox="0 0 100 100">
      <circle cx="${GROK_MARK_DISC.cx}" cy="${GROK_MARK_DISC.cy}" r="${GROK_MARK_DISC.r}" fill="none" stroke="#ff4081" stroke-width="0.35" opacity="0.55"/>
      ${grokMarkEyeSvg()}
    </svg>`,
  );

  const faceMarkup = renderToStaticMarkup(
    createElement(GrokBotFace, { size: 48, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  if (!faceMarkup.includes('grok-bot-face__eye-slot--left')) {
    throw new Error("expected g+rect eye slots");
  }
  if (faceMarkup.includes("<rect") && faceMarkup.match(/<rect[^>]*transform=/)) {
    throw new Error("rect must not carry transform (rotation on g)");
  }

  const decalMarkup = renderToStaticMarkup(createElement(GrokHeroDecal, { size: 48 }));

  const inlineTokens = (svg: string) =>
    svg
      .replaceAll("var(--grok-bot-gray-dark-sheen)", "#464f59")
      .replaceAll("var(--grok-bot-gray-dark-base)", "#1c2026")
      .replaceAll("var(--grok-bot-gray-dark-rim)", "#0e1014")
      .replaceAll("var(--grok-bot-gray-dark-highlight)", "#7a8694")
      .replaceAll("var(--grok-mark-paper)", "#f6f4ef");

  const extractSvg = (markup: string) => {
    const m = markup.match(/<svg[\s\S]*<\/svg>/);
    if (!m) throw new Error("no svg");
    return Buffer.from(inlineTokens(m[0]));
  };

  const targetBuf = await sharp(targetRef).ensureAlpha().toBuffer();
  const wrongBuf = await sharp(wrongRef).ensureAlpha().toBuffer();
  const { width: refW = 178, height: refH = 204 } = await sharp(targetBuf).metadata();

  const overlayPng = await sharp(overlaySvg).png().toBuffer();
  const targetOverlay = await sharp(targetBuf)
    .composite([
      {
        input: overlayPng,
        left: Math.round(pxCx - pxR),
        top: Math.round(pxCy - pxR),
        blend: "over",
      },
    ])
    .resize(220, 220, { fit: "inside", background: "#f3f3f4" })
    .png()
    .toBuffer();

  const facePng = await sharp(extractSvg(faceMarkup)).resize(120, 120).png().toBuffer();
  const decalPng = await sharp(extractSvg(decalMarkup)).resize(120, 120).png().toBuffer();
  const wrongPng = await sharp(wrongBuf)
    .resize(220, 220, { fit: "inside", background: "#ececec" })
    .png()
    .toBuffer();

  const panelW = 240;
  const panelH = 260;
  const final = await sharp({
    create: {
      width: panelW * 3 + 32,
      height: panelH + 40,
      channels: 4,
      background: { r: 24, g: 26, b: 30, alpha: 255 },
    },
  })
    .composite([
      { input: wrongPng, left: 8, top: 28 },
      { input: targetOverlay, left: panelW + 16, top: 28 },
      { input: facePng, left: panelW * 2 + 24, top: 36 },
      { input: decalPng, left: panelW * 2 + 24, top: 160 },
      {
        input: Buffer.from(
          `<svg width="${panelW * 3}" height="24" xmlns="http://www.w3.org/2000/svg">
            <text x="8" y="16" fill="#aaa" font-size="11" font-family="sans-serif">prod wrong</text>
            <text x="${panelW + 16}" y="16" fill="#aaa" font-size="11" font-family="sans-serif">target+cyan</text>
            <text x="${panelW * 2 + 24}" y="16" fill="#aaa" font-size="11" font-family="sans-serif">face 48px / hero decal</text>
          </svg>`,
        ),
        left: 0,
        top: 6,
      },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, final);
  console.log("wrote", outPath, { refW, refH });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});