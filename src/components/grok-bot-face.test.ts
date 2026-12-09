import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  GROK_EYE_HEIGHT_REST,
  GROK_EYE_MIN_HEIGHT_RATIO,
  GROK_EYE_REST,
  GROK_EYE_TILT_DEG,
  GROK_EYE_WIDTH,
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

test("GrokBotFace resting eyes: identical parallel pills, upper-left", () => {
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
  assert.match(html, /grok-bot-face__eyes[^>]*transform="translate\(0 0\)"/);
  const widthMatches = html.match(/width="8"/g);
  assert.ok(widthMatches && widthMatches.length === 2, "both pills share width");
  const heightMatches = html.match(new RegExp(`height="${GROK_EYE_HEIGHT_REST}"`, "g"));
  assert.ok(heightMatches && heightMatches.length === 2, "both pills share rest height");
  assert.ok(!html.includes("grok-eye-recess"), "flat white eyes — no recess filter");
});

test("grokEyeBounds: symmetric height, tilt 35–40°, rim inset", () => {
  const bounds = grokEyeBounds();

  assert.ok(GROK_EYE_TILT_DEG >= 35 && GROK_EYE_TILT_DEG <= 40, "tilt in target band");
  assert.equal(bounds.tiltDeg, GROK_EYE_TILT_DEG);
  assert.ok(bounds.outer.minY < bounds.inner.minY || GROK_EYE_REST.outer.cy < GROK_EYE_REST.inner.cy);
  assert.ok(
    GROK_EYE_REST.outer.cy < GROK_EYE_REST.inner.cy,
    "left (outer) pill sits higher than right",
  );
  assert.ok(GROK_EYE_REST.inner.cx > GROK_EYE_REST.outer.cx, "inner pill toward center");
  assert.ok(
    bounds.centerGap >= GROK_EYE_WIDTH * 0.95 && bounds.centerGap <= GROK_EYE_WIDTH * 1.45,
    "gap ≈ one pill width",
  );

  const heightRatio = GROK_EYE_HEIGHT_REST / 100;
  assert.ok(heightRatio >= 0.22 && heightRatio <= 0.26, "pill length 22–26% of disc diameter");

  for (const pill of [bounds.outer, bounds.inner]) {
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
  assert.ok(bounds.outerLeftRimInset >= GROK_EYE_WIDTH * 0.3, "outer pill inset from left rim");
  assert.ok(bounds.outerTopRimInset >= 5, "outer pill clears upper disc rim");
});

test("idle expression floor keeps mini FAB readable", () => {
  const minH = GROK_EYE_HEIGHT_REST * GROK_EYE_MIN_HEIGHT_RATIO;
  assert.ok(minH >= 12, "squint/blink floor avoids wounded crush at 20–48px");
});