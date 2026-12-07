import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { isHeroMacLockupEnabled } from "@/lib/hero-mac-lockup";

describe("isHeroMacLockupEnabled", () => {
  const original = process.env.NEXT_PUBLIC_HERO_MAC_OS;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_HERO_MAC_OS;
    } else {
      process.env.NEXT_PUBLIC_HERO_MAC_OS = original;
    }
  });

  it("is false by default", () => {
    delete process.env.NEXT_PUBLIC_HERO_MAC_OS;
    assert.equal(isHeroMacLockupEnabled(), false);
  });

  it("is true for 1 or true", () => {
    process.env.NEXT_PUBLIC_HERO_MAC_OS = "1";
    assert.equal(isHeroMacLockupEnabled(), true);
    process.env.NEXT_PUBLIC_HERO_MAC_OS = "true";
    assert.equal(isHeroMacLockupEnabled(), true);
  });
});