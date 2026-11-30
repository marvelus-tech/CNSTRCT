import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  TRIAGE_MATCHING_SPLASH_MS,
  TRIAGE_MATCHING_SPLASH_REDUCED_MS,
  triageMatchingSplashDelayMs,
} from "@/lib/triage-matching-splash-timing";

describe("triage-matching-splash-timing", () => {
  it("uses full duration when motion is not reduced", () => {
    assert.equal(triageMatchingSplashDelayMs(false), TRIAGE_MATCHING_SPLASH_MS);
    assert.equal(TRIAGE_MATCHING_SPLASH_MS, 2500);
  });

  it("uses shorter duration when motion is reduced", () => {
    assert.equal(triageMatchingSplashDelayMs(true), TRIAGE_MATCHING_SPLASH_REDUCED_MS);
    assert.equal(TRIAGE_MATCHING_SPLASH_REDUCED_MS, 400);
  });
});