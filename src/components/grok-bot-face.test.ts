import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_REST,
  GROK_EYE_TILT_DEG,
  GROK_EYE_WIDTH,
  GrokBotFace,
} from "@/components/grok-bot-face";

test("GrokBotFace resting eyes use upper-left reference layout", () => {
  const html = renderToStaticMarkup(
    createElement(GrokBotFace, {
      size: 100,
      seed: 0,
      lookBias: "left",
      tone: "gray-dark",
    }),
  );

  assert.match(html, new RegExp(`rotate\\(${GROK_EYE_TILT_DEG}\\)`));
  assert.match(html, new RegExp(`translate\\(${GROK_EYE_REST.outer.cx} ${GROK_EYE_REST.outer.cy}\\)`));
  assert.match(html, new RegExp(`translate\\(${GROK_EYE_REST.inner.cx} ${GROK_EYE_REST.inner.cy}\\)`));
  assert.match(html, new RegExp(`width="${GROK_EYE_WIDTH}"`));
  assert.ok(GROK_EYE_REST.inner.cy < GROK_EYE_REST.outer.cy, "inner pill sits higher than outer");
  assert.ok(GROK_EYE_REST.inner.cx > GROK_EYE_REST.outer.cx, "inner pill sits toward center");
  assert.ok(GROK_EYE_REST.outer.cx < 50 && GROK_EYE_REST.outer.cy < 50);
  assert.ok(GROK_EYE_REST.inner.cx < 50 && GROK_EYE_REST.inner.cy < 50);
});