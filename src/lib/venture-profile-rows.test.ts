import assert from "node:assert/strict";
import test from "node:test";

import { ventureProfileRows } from "./venture-profile-rows";

test("ventureProfileRows maps triage snapshot fields", () => {
  const rows = ventureProfileRows({
    userId: "u1",
    interests: "cleaning",
    skills: "sales",
    hasIdea: false,
    ideaText: "",
    space: "garage",
    capital: "100-500",
    trades: "no",
    location: "Melbourne",
    country: "AU",
    currency: "AUD",
    timezone: "Australia/Melbourne",
    constraints: "",
  });
  assert.deepEqual(rows[0], ["Interests", "cleaning"]);
  assert.match(String(rows.find(([k]) => k === "Market")?.[1]), /Australia/);
  assert.equal(rows.find(([k]) => k === "Idea")?.[1], "Not yet");
});