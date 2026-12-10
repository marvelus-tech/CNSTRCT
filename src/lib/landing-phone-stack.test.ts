import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  LANDING_PHONE_STACK_CYCLE_HOLD_MS,
  LANDING_PHONE_STACK_EXIT_MS,
  LANDING_PHONE_STACK_STAGGER_MS,
  bootstrapVisibleCount,
  modIndex,
  nextFeedIndexAfterCycle,
  slotNotificationIndices,
  stackIsFull,
} from "@/lib/landing-phone-stack";

describe("landing-phone-stack", () => {
  it("exports timing constants", () => {
    assert.equal(LANDING_PHONE_STACK_STAGGER_MS, 500);
    assert.equal(LANDING_PHONE_STACK_CYCLE_HOLD_MS, 4_000);
    assert.equal(LANDING_PHONE_STACK_EXIT_MS, 400);
  });

  it("wraps notification indices", () => {
    assert.equal(modIndex(-1, 3), 2);
    assert.equal(modIndex(3, 3), 0);
    assert.equal(modIndex(4, 3), 1);
  });

  it("bootstraps empty to three slots then cycles feed cursor", () => {
    const length = 3;

    assert.equal(bootstrapVisibleCount(0), 0);
    assert.deepEqual(
      slotNotificationIndices(1, length).map((s) => s.notificationIndex),
      [0],
    );
    assert.deepEqual(
      slotNotificationIndices(2, length).map((s) => s.notificationIndex),
      [0, 1],
    );
    assert.deepEqual(
      slotNotificationIndices(3, length).map((s) => s.notificationIndex),
      [0, 1, 2],
    );
    assert.equal(stackIsFull(3), true);

    const afterCycle = nextFeedIndexAfterCycle(3, length);
    assert.equal(afterCycle, 4);
    assert.deepEqual(
      slotNotificationIndices(afterCycle, length).map((s) => s.notificationIndex),
      [1, 2, 0],
    );
    assert.deepEqual(
      slotNotificationIndices(nextFeedIndexAfterCycle(4, length), length).map((s) => s.notificationIndex),
      [2, 0, 1],
    );
  });
});