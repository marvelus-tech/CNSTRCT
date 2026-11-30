import assert from "node:assert/strict";
import test from "node:test";
import { LANDING_PLAN_ORDER, OVERAGE_COPY, PLANS } from "./plans";

test("adopted rev 2 list prices and credits", () => {
  assert.equal(PLANS.starter.priceUsd, 89);
  assert.equal(PLANS.starter.tokenCredits, 500_000);
  assert.equal(PLANS.starter.maxBusinesses, 1);
  assert.equal(PLANS.starter.agentCount, 3);

  assert.equal(PLANS.pro.priceUsd, 149);
  assert.equal(PLANS.pro.tokenCredits, 1_500_000);
  assert.equal(PLANS.pro.maxBusinesses, 3);
  assert.equal(PLANS.pro.agentCount, 3);

  assert.equal(PLANS.scale.priceUsd, 379);
  assert.equal(PLANS.scale.tokenCredits, 5_000_000);
  assert.equal(PLANS.scale.maxBusinesses, 10);
  assert.equal(PLANS.scale.agentCount, 5);
});

test("landing plan order covers all tiers", () => {
  assert.deepEqual(LANDING_PLAN_ORDER, ["starter", "pro", "scale"]);
});

test("overage copy cites agent-work credits only", () => {
  assert.match(OVERAGE_COPY, /\$12 per 100k agent-work credits/);
  assert.doesNotMatch(OVERAGE_COPY, /computer hour/i);
});