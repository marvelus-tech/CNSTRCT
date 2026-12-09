import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GROK_EYE_TILT_DEG, GrokBotFace } from "@/components/grok-bot-face";
import { toneForRole, WorkspaceBotAvatar } from "./workspace-bot-avatar";

test("GrokBotFace renders spherical disc with dimensional gradients", () => {
  const html = renderToStaticMarkup(
    createElement(GrokBotFace, {
      size: 46,
      seed: 0,
      lookBias: "left",
      tone: "orange",
    }),
  );
  assert.match(html, /<circle\b/);
  assert.match(html, /grok-bot-face__disc/);
  assert.doesNotMatch(html, /grok-bot-face__hex/);
  assert.doesNotMatch(html, /BRAND_HEX/);
  assert.match(html, /radialGradient/);
  assert.match(html, /data-grok-tone="orange"/);
  assert.match(html, /data-grok-eye-layout="upper-left"/);
  assert.match(html, /grok-bot-face__eye-slot--left/);
  assert.match(html, /grok-bot-face__eye-slot--right/);
  assert.match(html, new RegExp(`rotate\\(${GROK_EYE_TILT_DEG}\\)`));
  assert.match(html, /grok-bot-face__eye/);
});

test("toneForRole maps workspace agents to four-tone palette", () => {
  assert.equal(toneForRole("orchestrator"), "gray-dark");
  assert.equal(toneForRole("scout"), "orange");
  assert.equal(toneForRole("matcher"), "green");
});

test("WorkspaceBotAvatar scout uses orange round bot", () => {
  const html = renderToStaticMarkup(createElement(WorkspaceBotAvatar, { role: "scout", mini: true }));
  assert.match(html, /data-grok-tone="orange"/);
  assert.match(html, /workspace-bot-avatar/);
  assert.match(html, /<circle\b/);
  assert.doesNotMatch(html, /fill--blue/);
  assert.doesNotMatch(html, /2563eb/);
});