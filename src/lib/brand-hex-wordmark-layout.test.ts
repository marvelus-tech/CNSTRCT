import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BRAND_HEX_VIEWBOX } from "@/lib/brand-hex-path";
import {
  HEX_BIZ_TEXT_LAYOUT,
  HEX_OS_TEXT_LAYOUT,
  HEX_WORDMARK_CREASE_X,
  hexWordmarkUsesBrandPath,
} from "@/lib/brand-hex-wordmark-layout";

describe("brand-hex-wordmark-layout", () => {
  it("uses the shared business hex viewBox and path", () => {
    assert.equal(BRAND_HEX_VIEWBOX, "0 0 100 108.36");
    assert.equal(hexWordmarkUsesBrandPath(), true);
  });

  it("places the crease on the hex centerline", () => {
    assert.equal(HEX_WORDMARK_CREASE_X, 50);
  });

  it("labels Biz then OS with caps on OS", () => {
    assert.equal(HEX_BIZ_TEXT_LAYOUT.text, "Biz");
    assert.equal(HEX_OS_TEXT_LAYOUT.text, "OS");
    assert.ok(HEX_BIZ_TEXT_LAYOUT.x < HEX_WORDMARK_CREASE_X);
    assert.ok(HEX_OS_TEXT_LAYOUT.x >= HEX_WORDMARK_CREASE_X - 1);
  });
});