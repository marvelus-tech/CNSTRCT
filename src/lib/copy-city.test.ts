import assert from "node:assert/strict";
import test from "node:test";
import { businessName, cityOf } from "./copy";
import type { Profile } from "./types";

test("cityOf ignores long free-text answers that are not place names", () => {
  assert.equal(cityOf("QA test answer"), "your area");
  assert.equal(cityOf("Austin, TX"), "Austin");
});

test("businessName uses sanitized city not raw triage sentence", () => {
  const profile: Profile = {
    interests: "QA test answer",
    skills: "testing",
    hasIdea: false,
    ideaText: "",
    space: "corner",
    capital: "under-100",
    trades: "no",
    location: "QA test answer",
    constraints: "",
    userId: "u1",
  };
  assert.equal(businessName(profile, "content-clipping"), "your area Clip Studio");
});