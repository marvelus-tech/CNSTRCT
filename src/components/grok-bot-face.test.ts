import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_HEIGHT_REST,
  GROK_EYE_REST,
  GROK_EYE_TILT_DEG,
  GROK_EYE_WIDTH,
  GrokBotFace,
  grokEyeBounds,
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
  assert.match(
    html,
    new RegExp(
      `translate\\(${String(GROK_EYE_REST.outer.cx)} ${String(GROK_EYE_REST.outer.cy)}\\)`,
    ),
  );
  assert.match(
    html,
    new RegExp(
      `translate\\(${String(GROK_EYE_REST.inner.cx)} ${String(GROK_EYE_REST.inner.cy)}\\)`,
    ),
  );
  assert.match(html, /grok-bot-face__eyes[^>]*transform="translate\(-6 0\)"/);
  assert.match(html, new RegExp(`width="${GROK_EYE_WIDTH}"`));
  assert.match(html, new RegExp(`height="${GROK_EYE_HEIGHT_REST}"`));
  assert.ok(!html.includes("grok-eye-recess"), "eye recess drop shadow filter removed");
  assert.ok(GROK_EYE_REST.inner.cy < GROK_EYE_REST.outer.cy, "inner pill sits higher than outer");
  assert.ok(GROK_EYE_REST.inner.cx > GROK_EYE_REST.outer.cx, "inner pill sits toward center");
  assert.ok(GROK_EYE_REST.outer.cx < 50 && GROK_EYE_REST.outer.cy < 50);
  assert.ok(GROK_EYE_REST.inner.cx < 50 && GROK_EYE_REST.inner.cy < 50);
});

test("grokEyeBounds resting pose matches reference edge insets", () => {
  const bounds = grokEyeBounds();

  assert.ok(bounds.minDiscEdgeInset > 0.5, "pills stay inside disc");
  assert.ok(
    bounds.outerLeftRimInset >= GROK_EYE_WIDTH * 0.35,
    "outer pill inset from left rim (~½ pill width)",
  );
  assert.ok(bounds.outerTopRimInset >= 8, "outer pill clears upper disc rim per reference capture");

  const centerGap = Math.hypot(
    GROK_EYE_REST.inner.cx - GROK_EYE_REST.outer.cx,
    GROK_EYE_REST.inner.cy - GROK_EYE_REST.outer.cy,
  );
  assert.ok(centerGap >= 9 && centerGap <= 14, "inter-pill center gap matches reference spacing");

  const heightRatio = GROK_EYE_HEIGHT_REST / 100;
  assert.ok(heightRatio >= 0.14 && heightRatio <= 0.22, "pill length ~17% of disc diameter");
  assert.equal(GROK_EYE_TILT_DEG, 45);
});