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
  assert.match(html, new RegExp(`translate\\(${GROK_EYE_REST.outer.cx} ${GROK_EYE_REST.outer.cy}\\)`));
  assert.match(html, new RegExp(`translate\\(${GROK_EYE_REST.inner.cx} ${GROK_EYE_REST.inner.cy}\\)`));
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
  assert.ok(
    bounds.outerTopRimInset >= GROK_EYE_HEIGHT_REST * 0.65,
    "outer pill top ~one pill-length from disc top",
  );

  const centerGap = Math.hypot(
    GROK_EYE_REST.inner.cx - GROK_EYE_REST.outer.cx,
    GROK_EYE_REST.inner.cy - GROK_EYE_REST.outer.cy,
  );
  assert.ok(
    centerGap >= GROK_EYE_WIDTH * 0.85 && centerGap <= GROK_EYE_WIDTH * 1.6,
    "inter-pill center gap ≈ one pill width",
  );

  const heightRatio = GROK_EYE_HEIGHT_REST / 100;
  assert.ok(heightRatio >= 0.25 && heightRatio <= 0.33, "pill length 25–33% of disc diameter");
});