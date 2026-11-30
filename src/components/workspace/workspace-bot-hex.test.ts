import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GrokBotFace } from "@/components/grok-bot-face";

test("GrokBotFace hex variant fills brand path instead of disc circle", () => {
  const html = renderToStaticMarkup(
    createElement(GrokBotFace, {
      variant: "hex",
      size: 46,
      seed: 0,
      lookBias: "left",
      discClassName: "workspace-bot-hex__fill--orange",
    }),
  );
  assert.doesNotMatch(html, /<circle\b/);
  assert.doesNotMatch(html, /grok-bot-face__disc\b/);
  assert.match(html, /grok-bot-face__hex/);
  assert.match(html, /workspace-bot-hex__fill--orange/);
  assert.match(html, /grok-bot-face__eye/);
});