"use client";

import { useEffect, useRef, useState } from "react";
import type { LandingPhoneNotification } from "@/lib/landing-phone-notifications";
import {
  LANDING_PHONE_STACK_CYCLE_HOLD_MS,
  LANDING_PHONE_STACK_EXIT_MS,
  LANDING_PHONE_STACK_SLOT_COUNT,
  LANDING_PHONE_STACK_STAGGER_MS,
  type LandingPhoneSlotIndex,
  type LandingPhoneSlotMotion,
  modIndex,
  nextFeedIndexAfterCycle,
  slotNotificationIndices,
  stackIsFull,
} from "@/lib/landing-phone-stack";
import { readPrefersReducedMotion } from "@/lib/triage-matching-splash-timing";

export type LandingPhoneStackSlot = {
  key: string;
  slot: LandingPhoneSlotIndex;
  item: LandingPhoneNotification | null;
  motion: LandingPhoneSlotMotion;
};

export type UseLandingPhoneNotificationStackOptions = {
  notifications: readonly LandingPhoneNotification[];
  inView: boolean;
  reducedMotion?: boolean;
};

export type UseLandingPhoneNotificationStackResult = {
  reducedMotion: boolean;
  staticStack: boolean;
  slots: LandingPhoneStackSlot[];
};

function emptySlots(): LandingPhoneStackSlot[] {
  return Array.from({ length: LANDING_PHONE_STACK_SLOT_COUNT }, (_, slot) => ({
    key: `empty-${slot}`,
    slot: slot as LandingPhoneSlotIndex,
    item: null,
    motion: "hidden" as const,
  }));
}

function buildSlotsFromFeed(
  notifications: readonly LandingPhoneNotification[],
  feedIndex: number,
  keyGen: Map<number, number>,
  enteringSlot: LandingPhoneSlotIndex | null,
): LandingPhoneStackSlot[] {
  const slots = emptySlots();
  const visible = slotNotificationIndices(feedIndex, notifications.length);

  for (const { slot, notificationIndex } of visible) {
    const item = notifications[notificationIndex];
    if (!item) continue;
    const generation = keyGen.get(notificationIndex) ?? 0;
    const motion: LandingPhoneSlotMotion =
      enteringSlot === slot ? "enter" : feedIndex === 0 ? "hidden" : "idle";
    slots[slot] = {
      key: `${item.id}-${generation}`,
      slot,
      item,
      motion,
    };
  }
  return slots;
}

export function useLandingPhoneNotificationStack({
  notifications,
  inView,
  reducedMotion: reducedMotionProp,
}: UseLandingPhoneNotificationStackOptions): UseLandingPhoneNotificationStackResult {
  const [reducedMotion, setReducedMotion] = useState(() =>
    reducedMotionProp ?? (typeof window !== "undefined" ? readPrefersReducedMotion() : false),
  );
  const [slots, setSlots] = useState<LandingPhoneStackSlot[]>(() => emptySlots());
  const feedIndexRef = useRef(0);
  const keyGenRef = useRef(new Map<number, number>());
  const runIdRef = useRef(0);

  useEffect(() => {
    if (reducedMotionProp !== undefined) {
      setReducedMotion(reducedMotionProp);
      return undefined;
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [reducedMotionProp]);

  useEffect(() => {
    if (reducedMotion) {
      runIdRef.current += 1;
      if (notifications.length === 0) {
        setSlots(emptySlots());
        return undefined;
      }
      const staticSlots = emptySlots();
      for (let slot = 0; slot < Math.min(LANDING_PHONE_STACK_SLOT_COUNT, notifications.length); slot += 1) {
        const item = notifications[slot];
        if (!item) continue;
        staticSlots[slot] = {
          key: item.id,
          slot: slot as LandingPhoneSlotIndex,
          item,
          motion: "idle",
        };
      }
      setSlots(staticSlots);
      return undefined;
    }

    if (!inView || notifications.length === 0) {
      return undefined;
    }

    const runId = (runIdRef.current += 1);
    const timeouts: number[] = [];
    let cancelled = false;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled && runId === runIdRef.current) fn();
      }, ms);
      timeouts.push(id);
    };

    const bumpKey = (notificationIndex: number) => {
      const prev = keyGenRef.current.get(notificationIndex) ?? 0;
      keyGenRef.current.set(notificationIndex, prev + 1);
    };

    const showFeed = (feedIndex: number, enteringSlot: LandingPhoneSlotIndex | null) => {
      setSlots(buildSlotsFromFeed(notifications, feedIndex, keyGenRef.current, enteringSlot));
    };

    const finishEnter = (feedIndex: number) => {
      showFeed(feedIndex, null);
    };

    const runBootstrapFrom = (startFeed: number) => {
      if (startFeed === 0) {
        feedIndexRef.current = 0;
        keyGenRef.current = new Map();
        setSlots(emptySlots());
      }

      const revealNext = (targetFeed: number) => {
        const enteringIndex = modIndex(targetFeed - 1, notifications.length);
        bumpKey(enteringIndex);
        const enteringSlot = (targetFeed - 1) as LandingPhoneSlotIndex;
        feedIndexRef.current = targetFeed;
        showFeed(targetFeed, enteringSlot);

        schedule(() => {
          finishEnter(targetFeed);
          if (targetFeed < LANDING_PHONE_STACK_SLOT_COUNT) {
            schedule(() => revealNext(targetFeed + 1), LANDING_PHONE_STACK_STAGGER_MS);
          } else {
            schedule(runCycleSteady, LANDING_PHONE_STACK_CYCLE_HOLD_MS);
          }
        }, LANDING_PHONE_STACK_STAGGER_MS);
      };

      if (startFeed >= LANDING_PHONE_STACK_SLOT_COUNT) {
        schedule(runCycleSteady, LANDING_PHONE_STACK_CYCLE_HOLD_MS);
        return;
      }

      if (startFeed > 0) {
        finishEnter(startFeed);
        schedule(() => revealNext(startFeed + 1), LANDING_PHONE_STACK_STAGGER_MS);
      } else {
        schedule(() => revealNext(1), LANDING_PHONE_STACK_STAGGER_MS);
      }
    };

    const runCycleSteady = () => {
      if (!stackIsFull(feedIndexRef.current)) return;

      setSlots((prev) =>
        prev.map((s, i) => {
          if (!s.item) return s;
          if (i === 0) return { ...s, motion: "exit" };
          return { ...s, motion: "idle" };
        }),
      );

      schedule(() => {
        const nextFeed = nextFeedIndexAfterCycle(feedIndexRef.current, notifications.length);
        const newBottomIndex = modIndex(nextFeed - 1, notifications.length);
        bumpKey(newBottomIndex);

        setSlots((prev) => {
          const mid = prev[1];
          const bot = prev[2];
          const next = emptySlots();
          if (mid.item) {
            next[0] = { ...mid, slot: 0, motion: "shift" };
          }
          if (bot.item) {
            next[1] = { ...bot, slot: 1, motion: "shift" };
          }
          const newItem = notifications[newBottomIndex];
          if (newItem) {
            const generation = keyGenRef.current.get(newBottomIndex) ?? 0;
            next[2] = {
              key: `${newItem.id}-${generation}`,
              slot: 2,
              item: newItem,
              motion: "enter",
            };
          }
          return next;
        });

        feedIndexRef.current = nextFeed;

        schedule(() => {
          setSlots((prev) =>
            prev.map((s) => (s.item && s.motion !== "hidden" ? { ...s, motion: "idle" } : s)),
          );
          schedule(runCycleSteady, LANDING_PHONE_STACK_CYCLE_HOLD_MS);
        }, LANDING_PHONE_STACK_STAGGER_MS);
      }, LANDING_PHONE_STACK_EXIT_MS);
    };

    const startFeed = feedIndexRef.current;
    if (!stackIsFull(startFeed)) {
      runBootstrapFrom(startFeed);
    } else {
      finishEnter(startFeed);
      schedule(runCycleSteady, LANDING_PHONE_STACK_CYCLE_HOLD_MS);
    }

    return () => {
      cancelled = true;
      for (const id of timeouts) window.clearTimeout(id);
    };
  }, [inView, notifications, reducedMotion]);

  return {
    reducedMotion,
    staticStack: reducedMotion,
    slots,
  };
}