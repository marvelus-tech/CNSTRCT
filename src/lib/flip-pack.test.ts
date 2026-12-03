import assert from "node:assert/strict";
import test from "node:test";
import {
  marginPct,
  marginUsd,
  normalizeFlipPack,
  parseFlipPack,
  withinRadius,
  flipSpendFromArgs,
} from "./flip-pack";

test("margin helpers", () => {
  assert.equal(marginUsd(200, 100, 20), 80);
  assert.equal(marginPct(200, 100, 20), 40);
  assert.equal(withinRadius(18, 20), true);
  assert.equal(withinRadius(25, 20), false);
});

test("normalizeFlipPack clamps values", () => {
  const pack = normalizeFlipPack({ city: "  Austin ", radiusKm: 3, minMarginPct: 99 });
  assert.equal(pack.radiusKm, 5);
  assert.equal(pack.minMarginPct, 50);
  assert.equal(pack.city, "Austin");
});

test("parseFlipPack falls back on bad json", () => {
  const pack = parseFlipPack("{not json", "Dallas");
  assert.equal(pack.city, "Dallas");
});

test("flipSpendFromArgs detects structured spend", () => {
  assert.equal(
    flipSpendFromArgs({ amountUsd: 50, purpose: "test" }),
    null,
  );
  const flip = flipSpendFromArgs({
    amountUsd: 50,
    purpose: "couch",
    itemLabel: "Sectional",
    askUsd: 50,
    resaleUsd: 120,
  });
  assert.ok(flip);
  assert.equal(flip?.itemLabel, "Sectional");
});