#!/usr/bin/env node
/**
 * Static gray-dark orb at 48px + 96px for shading review.
 * Output: GROK_ORB_SHADING_OUT or BizOS media path.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GrokBotFace } from "../src/components/grok-bot-face.tsx";

const outPath =
  process.env.GROK_ORB_SHADING_OUT ??
  "/cursor/stores/bc-01a1d7b6-44b8-7dfe-b446-1122a48a0db0/media/grokbot-reference/orb-shading-after.png";

const GRAY_DARK_TOKENS: Record<string, string> = {
  "var(--grok-bot-gray-dark-sheen)": "#5c6672",
  "var(--grok-bot-gray-dark-base)": "#101318",
  "var(--grok-bot-gray-dark-rim)": "#040506",
  "var(--grok-bot-gray-dark-highlight)": "#a8b4c0",
  "var(--grok-mark-paper)": "#f6f4ef",
};

function inlineTokens(svg: string): string {
  let out = svg;
  for (const [token, hex] of Object.entries(GRAY_DARK_TOKENS)) {
    out = out.replaceAll(token, hex);
  }
  return out;
}

async function main() {
  const { default: sharp } = await import("sharp");
  mkdirSync(dirname(outPath), { recursive: true });

  const faceMarkup = renderToStaticMarkup(
    createElement(GrokBotFace, { size: 96, seed: 0, lookBias: "left", tone: "gray-dark" }),
  );
  const match = faceMarkup.match(/<svg[\s\S]*<\/svg>/);
  if (!match) throw new Error("no svg in face markup");
  const svgBuf = Buffer.from(inlineTokens(match[0]));

  const face48 = await sharp(svgBuf).resize(48, 48).png().toBuffer();
  const face96 = await sharp(svgBuf).resize(96, 96).png().toBuffer();

  const pad = 24;
  const gap = 20;
  const canvas = await sharp({
    create: {
      width: pad * 2 + 48 + gap + 96,
      height: pad * 2 + 96,
      channels: 4,
      background: { r: 245, g: 245, b: 247, alpha: 255 },
    },
  })
    .composite([
      { input: face48, left: pad, top: pad + Math.round((96 - 48) / 2) },
      { input: face96, left: pad + 48 + gap, top: pad },
    ])
    .png()
    .toBuffer();

  writeFileSync(outPath, canvas);
  console.log("wrote", outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});