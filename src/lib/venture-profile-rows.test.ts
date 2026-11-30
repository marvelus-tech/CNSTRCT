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
    constraints: "",
  });
  assert.deepEqual(rows[0], ["Interests", "cleaning"]);
  assert.equal(rows.find(([k]) => k === "Idea")?.[1], "Not yet");
});