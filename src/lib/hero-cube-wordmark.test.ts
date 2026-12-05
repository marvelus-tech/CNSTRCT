import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { isHeroCubeWordmarkEnabled } from "@/lib/hero-cube-wordmark";

describe("isHeroCubeWordmarkEnabled", () => {
  const original = process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK;
    } else {
      process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK = original;
    }
  });

  it("is false by default", () => {
    delete process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK;
    assert.equal(isHeroCubeWordmarkEnabled(), false);
  });

  it("is true for 1 or true", () => {
    process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK = "1";
    assert.equal(isHeroCubeWordmarkEnabled(), true);
    process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK = "true";
    assert.equal(isHeroCubeWordmarkEnabled(), true);
  });
});