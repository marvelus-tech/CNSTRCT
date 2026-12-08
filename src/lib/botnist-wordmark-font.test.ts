import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOTNIST_WORDMARK_FONT_FAMILY_NAME } from "@/lib/botnist-wordmark-font.constants";

describe("botnist-wordmark-font", () => {
  it("uses Instrument Serif to match the BOTNIST marketing site", () => {
    assert.equal(BOTNIST_WORDMARK_FONT_FAMILY_NAME, "Instrument Serif");
  });
});