import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { liveCardCopy } from "./copy";
import { marketForCountry, tradeExclusionLine } from "./market";
import type { Profile } from "./types";

function profile(overrides: Partial<Profile>): Profile {
  return {
    userId: "u_test",
    interests: "tools",
    skills: "talking",
    hasIdea: false,
    ideaText: "",
    space: "garage",
    capital: "under-100",
    trades: "maybe",
    location: "Perth",
    country: "AU",
    currency: "AUD",
    timezone: "Australia/Perth",
    constraints: "",
    ...overrides,
  };
}

describe("market", () => {
  test("country mapping for US, AU, GB, CA, NZ, and fallback", () => {
    assert.equal(marketForCountry("US").currency, "USD");
    assert.equal(marketForCountry("AU").tradeSingular, "tradie");
    assert.equal(marketForCountry("GB").tradePlural, "tradespeople");
    assert.equal(marketForCountry("CA").tradeSingular, "contractor");
    assert.equal(marketForCountry("NZ").tradePlural, "tradies");
    assert.equal(marketForCountry("ZZ").countryCode, "INT");
    assert.equal(marketForCountry("ZZ").tradeSingular, "contractor");
  });

  test("localized home-services card copy", () => {
    const au = liveCardCopy(profile({ country: "AU", location: "Perth" }));
    assert.match(au.summary ?? "", /tradies/i);
    const us = liveCardCopy(profile({ country: "US", location: "Austin", currency: "USD" }));
    assert.match(us.summary ?? "", /contractors/i);
  });

  test("trade exclusion line respects market", () => {
    assert.match(tradeExclusionLine(profile({ country: "AU", trades: "no" })), /tradies/i);
    assert.match(tradeExclusionLine(profile({ country: "GB", trades: "no" })), /tradespeople/i);
  });
});