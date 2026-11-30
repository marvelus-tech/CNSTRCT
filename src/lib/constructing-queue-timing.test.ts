import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CONSTRUCTING_QUEUE_HOLD_MS,
  CONSTRUCTING_QUEUE_HOLD_REDUCED_MS,
  CONSTRUCTING_QUEUE_TRANSITION_MS,
  CONSTRUCTING_QUEUE_TRANSITION_REDUCED_MS,
  constructingQueueHoldMs,
  constructingQueueTransitionMs,
  nextConstructingQueueIndex,
} from "@/lib/constructing-queue-timing";

describe("constructing-queue-timing", () => {
  it("exports hold and transition durations", () => {
    assert.equal(CONSTRUCTING_QUEUE_HOLD_MS, 1200);
    assert.equal(CONSTRUCTING_QUEUE_TRANSITION_MS, 400);
    assert.equal(CONSTRUCTING_QUEUE_HOLD_REDUCED_MS, 1800);
    assert.equal(CONSTRUCTING_QUEUE_TRANSITION_REDUCED_MS, 300);
  });

  it("picks reduced timing when motion is reduced", () => {
    assert.equal(constructingQueueHoldMs(false), CONSTRUCTING_QUEUE_HOLD_MS);
    assert.equal(constructingQueueHoldMs(true), CONSTRUCTING_QUEUE_HOLD_REDUCED_MS);
    assert.equal(constructingQueueTransitionMs(false), CONSTRUCTING_QUEUE_TRANSITION_MS);
    assert.equal(constructingQueueTransitionMs(true), CONSTRUCTING_QUEUE_TRANSITION_REDUCED_MS);
  });

  it("advances queue index with wrap", () => {
    assert.equal(nextConstructingQueueIndex(0, 4), 1);
    assert.equal(nextConstructingQueueIndex(3, 4), 0);
    assert.equal(nextConstructingQueueIndex(0, 0), 0);
  });
});