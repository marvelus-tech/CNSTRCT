import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_REST,
  GROK_EYE_TILT_DEG,
  grokEyeBounds,
  GrokBotFace,
} from "@/components/grok-bot-face";

const DISC_CX = 50;
const DISC_CY = 50;
const DISC_R = 50;

function insideDisc(x: number, y: number): boolean {
  const dx = x - DISC_CX;
  const dy = y - DISC_CY;
  return dx * dx + dy * dy <= DISC_R * DISC_R;
}

test("GrokBotFace resting eyes use asymmetric upper-left reference layout", () => {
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
    new RegExp(`translate\\(${GROK_EYE_REST.outer.cx} ${GROK_EYE_REST.outer.cy}\\)`),
  );
  assert.match(
    html,
    new RegExp(`translate\\(${GROK_EYE_REST.inner.cx} ${GROK_EYE_REST.inner.cy}\\)`),
  );
  assert.match(html, new RegExp(`width="${GROK_EYE_REST.outer.width}"`));
  assert.match(html, new RegExp(`height="${GROK_EYE_REST.outer.height}"`));
  assert.match(html, new RegExp(`width="${GROK_EYE_REST.inner.width}"`));
  assert.match(html, new RegExp(`height="${GROK_EYE_REST.inner.height}"`));
  assert.ok(!html.includes("grok-eye-recess"), "flat white eyes — no recess filter");
});

test("grokEyeBounds: asymmetric heights, tilt, quadrant, rim inset", () => {
  const bounds = grokEyeBounds();
  const { outer, inner, tiltDeg } = bounds;

  assert.equal(tiltDeg, 28);
  assert.ok(inner.height > outer.height * 1.45, "inner pill ~1.5× outer height at rest");
  assert.ok(outer.cy < inner.cy, "outer (screen-left) sits higher than inner");
  assert.ok(inner.cx > outer.cx, "inner pill sits toward disc center");
  assert.ok(outer.cx < DISC_CX && outer.cy < DISC_CY, "outer in upper-left quadrant");
  assert.ok(inner.cx < DISC_CX && inner.cy < DISC_CY, "inner in upper-left quadrant");

  for (const pill of [outer, inner]) {
    const corners: [number, number][] = [
      [pill.minX, pill.minY],
      [pill.maxX, pill.minY],
      [pill.maxX, pill.maxY],
      [pill.minX, pill.maxY],
    ];
    for (const [x, y] of corners) {
      assert.ok(insideDisc(x, y), `pill corner (${x},${y}) inside disc`);
    }
  }

  assert.ok(bounds.minDiscEdgeInset > 0.5, "pills stay inside disc");
  assert.ok(
    bounds.outerLeftRimInset >= GROK_EYE_REST.outer.width * 0.35,
    "outer pill inset from left rim",
  );
  assert.ok(bounds.outerTopRimInset >= 6, "outer pill clears upper disc rim");
  assert.ok(outer.minX >= 6, "outer min rim inset from disc left");
  assert.ok(outer.minY >= 6, "outer min rim inset from disc top");
});