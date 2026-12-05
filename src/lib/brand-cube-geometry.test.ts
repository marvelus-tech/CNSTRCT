import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CUBE_BIZ_TEXT_LAYOUT,
  CUBE_OS_TEXT_LAYOUT,
  CUBE_WORDMARK_HEIGHT,
  CUBE_WORDMARK_VIEWBOX,
  CUBE_WORDMARK_WIDTH,
  cubeFacePathsClosed,
} from "@/lib/brand-cube-geometry";

describe("brand-cube-geometry", () => {
  it("exposes a stable viewBox and positive dimensions", () => {
    assert.equal(CUBE_WORDMARK_VIEWBOX, "0 0 240 216");
    assert.ok(CUBE_WORDMARK_WIDTH > 0);
    assert.ok(CUBE_WORDMARK_HEIGHT > 0);
  });

  it("closes all face paths", () => {
    assert.equal(cubeFacePathsClosed(), true);
  });

  it("labels Biz then OS with Mac-style caps on OS", () => {
    assert.equal(CUBE_BIZ_TEXT_LAYOUT.text, "Biz");
    assert.equal(CUBE_OS_TEXT_LAYOUT.text, "OS");
    assert.ok(CUBE_BIZ_TEXT_LAYOUT.transform.length > 0);
    assert.ok(CUBE_OS_TEXT_LAYOUT.transform.length > 0);
  });
});