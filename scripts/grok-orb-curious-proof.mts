#!/usr/bin/env node
/**
 * Overlay resting pills on target-orb-and-eyes.png + 48px render column.
 * Output: /opt/cursor/artifacts/grok-orb-curious-proof.png
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_HEIGHT_REST,
  GROK_EYE_REST,
  GROK_EYE_TILT_DEG,
  GROK_EYE_WIDTH,
  GrokBotFace,
} from "../src/components/grok-bot-face.tsx";

const targetRef =
  process.env.GROK_ORB_REF ??
  "/cursor/stores/self/media/grokbot-reference/target-orb-and-eyes.png";
const outPath = "/opt/cursor/artifacts/grok-orb-curious-proof.png";

async function main() {
  const { default: sharp } = await import("sharp");
  mkdirSync(dirname(outPath), { recursive: true });

  const refMeta = await sharp(targetRef).metadata();
  const refW = refMeta.width ?? 178;
  const refH = refMeta.height ?? 204;
  const viewSize = 200;

  const svgPills = ["outer", "inner"]
    .map((key) => {
      const p = GROK_EYE_REST[key as "outer" | "inner"];
      return `<g transform="translate(${p.cx} ${p.cy}) rotate(${GROK_EYE_TILT_DEG})">
        <rect x="${-GROK_EYE_WIDTH / 2}" y="${-GROK_EYE_HEIGHT_REST / 2}"
          width="${GROK_EYE_WIDTH}" height="${GROK_EYE_HEIGHT_REST}" rx="${GROK_EYE_WIDTH / 2}"
          fill="none" stroke="#00e5ff" stroke-width="0.45" opacity="0.95"/>
        <circle r="0.7" fill="#ff4081"/>
      </g>`;
    })
    .join("");

  const overlaySvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${viewSize}" height="${viewSize}" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="50" fill="none" stroke="#ff4081" stroke-width="0.35" opacity="0.65"/>
      ${svgPills}
    </svg>`,
  );

  const face48 = renderToStaticMarkup(
    createElement(GrokBotFace, { size: 48, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  const face96 = renderToStaticMarkup(
    createElement(GrokBotFace, { size: 96, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );

  const inlineGrayDarkTokens = (svg: string) =>
    svg
      .replaceAll("var(--grok-bot-gray-dark-sheen)", "#464f59")
      .replaceAll("var(--grok-bot-gray-dark-base)", "#1c2026")
      .replaceAll("var(--grok-bot-gray-dark-rim)", "#0e1014")
      .replaceAll("var(--grok-bot-gray-dark-highlight)", "#7a8694");

  const extractSvg = (markup: string) => {
    const m = markup.match(/<svg[\s\S]*<\/svg>/);
    if (!m) throw new Error("no svg in markup");
    return Buffer.from(inlineGrayDarkTokens(m[0]));
  };

  const overlayPng = await sharp(overlaySvg).png().toBuffer();
  const refPng = await sharp(targetRef).resize(viewSize, viewSize, { fit: "contain", background: "#f3f3f4" }).png().toBuffer();

  const overlayComposite = await sharp({
    create: {
      width: viewSize,
      height: viewSize,
      channels: 4,
      background: { r: 243, g: 243, b: 244, alpha: 255 },
    },
  })
    .composite([
      { input: refPng, left: 0, top: 0 },
      { input: overlayPng, left: 0, top: 0, blend: "over" },
    ])
    .png()
    .toBuffer();

  const face48Png = await sharp(extractSvg(face48)).resize(48, 48).png().toBuffer();
  const face96Png = await sharp(extractSvg(face96)).resize(96, 96).png().toBuffer();

  const pad = 12;
  const colW = 120;
  const canvasW = viewSize + pad + colW + pad + viewSize;
  const canvasH = Math.max(viewSize, 96 + 40) + pad * 2;

  const final = await sharp({
    create: {
      width: canvasW,
      height: canvasH,
      channels: 4,
      background: { r: 28, g: 30, b: 34, alpha: 255 },
    },
  })
    .composite([
      { input: refPng, left: pad, top: pad },
      { input: overlayComposite, left: pad, top: pad },
      { input: face48Png, left: viewSize + pad * 2, top: pad + 8 },
      { input: face96Png, left: viewSize + pad * 2, top: pad + 64 },
      {
        input: Buffer.from(
          `<svg width="${colW}" height="20"><text x="0" y="14" fill="#ccc" font-family="sans-serif" font-size="11">48px prod</text></svg>`,
        ),
        left: viewSize + pad * 2,
        top: pad - 2,
      },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, final);
  console.log("wrote", outPath, { refW, refH, tilt: GROK_EYE_TILT_DEG });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});