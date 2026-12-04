import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GrokBotFace } from "@/components/grok-bot-face";
import { toneForRole, WorkspaceBotHex } from "./workspace-bot-hex";

test("GrokBotFace hex variant uses brand path and dimensional gradients", () => {
  const html = renderToStaticMarkup(
    createElement(GrokBotFace, {
      variant: "hex",
      size: 46,
      seed: 0,
      lookBias: "left",
      tone: "orange",
    }),
  );
  assert.doesNotMatch(html, /<circle\b/);
  assert.doesNotMatch(html, /grok-bot-face__disc\b/);
  assert.match(html, /grok-bot-face__hex/);
  assert.match(html, /radialGradient/);
  assert.match(html, /data-grok-tone="orange"/);
  assert.match(html, /grok-bot-face__eye/);
});

test("toneForRole maps workspace agents to four-tone palette", () => {
  assert.equal(toneForRole("orchestrator"), "orange");
  assert.equal(toneForRole("scout"), "gray-mid");
  assert.equal(toneForRole("matcher"), "green");
});

test("WorkspaceBotHex scout uses gray-mid, not blue fill classes", () => {
  const html = renderToStaticMarkup(createElement(WorkspaceBotHex, { role: "scout", mini: true }));
  assert.match(html, /data-grok-tone="gray-mid"/);
  assert.doesNotMatch(html, /fill--blue/);
  assert.doesNotMatch(html, /2563eb/);
});