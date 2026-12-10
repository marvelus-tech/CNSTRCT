import assert from "node:assert/strict";
import test from "node:test";
import {
  GROK_MARK_DISC,
  GROK_MARK_EYES,
  GROK_MARK_INK_BODY_GRADIENT,
  GROK_MARK_PAPER_FILL,
  GROK_MARK_PAPER_HIGHLIGHT_GRADIENT,
  GROK_MARK_RIM_STROKE_GRADIENT,
  grokMarkEyeBounds,
  grokMarkEyeRectAtHeight,
  grokMarkEyeTransform,
} from "@/lib/grok-mark-spec";

const DISC_CX = GROK_MARK_DISC.cx;
const DISC_CY = GROK_MARK_DISC.cy;
const DISC_R = GROK_MARK_DISC.r;

function insideDisc(x: number, y: number): boolean {
  return Math.hypot(x - DISC_CX, y - DISC_CY) <= DISC_R;
}

test("authoritative eye rects: asymmetric width, left higher", () => {
  const [left, right] = GROK_MARK_EYES;
  assert.equal(left.width, 6.75);
  assert.equal(right.width, 10.23);
  assert.ok(right.width > left.width * 1.5);
  assert.ok(left.y < right.y, "left pill higher (smaller y)");
  assert.equal(left.rotateCy, left.y + left.height / 2);
  assert.equal(right.rotateCy, right.y + right.height / 2);
  assert.match(grokMarkEyeTransform(left), /rotate\(25\.2 20\.845 27\.475\)/);
  assert.match(grokMarkEyeTransform(right), /rotate\(26\.66 40\.555 31\.395\)/);
  const leftGeom = grokMarkEyeRectAtHeight(left, left.height);
  assert.equal(leftGeom.x, 17.47);
  assert.equal(leftGeom.y, 16.51);
});

test("grokMarkEyeBounds: AABB + rim kiss per authoritative spec", () => {
  const bounds = grokMarkEyeBounds();
  assert.ok(bounds.minDiscEdgeInset > -2.25, "eyes may kiss outer rim (authoritative)");
  assert.ok(bounds.left.minY < bounds.right.minY, "left eye AABB higher");
  assert.ok(bounds.right.maxX > bounds.left.maxX);
  assert.ok(insideDisc(bounds.right.minX + 2, bounds.right.minY + 4), "right eye sits on disc");
});

test("paper ink fill token", () => {
  assert.equal(GROK_MARK_PAPER_FILL, "#f6f4ef");
});

test("disc shading gradients: shadow upper-left, rim light lower-right", () => {
  assert.equal(GROK_MARK_INK_BODY_GRADIENT.cx, "28%");
  assert.equal(GROK_MARK_INK_BODY_GRADIENT.cy, "26%");
  assert.equal(GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.cx, "76%");
  assert.equal(GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.cy, "78%");
  assert.ok(
    Number.parseFloat(GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.r) >= 55,
    "highlight pool reaches lower-right mass",
  );
  assert.equal(GROK_MARK_RIM_STROKE_GRADIENT.x2, "94%");
  assert.equal(GROK_MARK_RIM_STROKE_GRADIENT.y2, "96%");
});