import assert from "node:assert/strict";
import test from "node:test";

import { opportunityCardsForProfile } from "./opportunity-cards";
import { parseProfile } from "./profile";
import type { Profile } from "./types";

const body = {
  interests: "woodworking",
  skills: "talking to neighbors",
  hasIdea: true,
  ideaText: "a cookie stand",
  space: "corner",
  capital: "none",
  trades: "maybe",
  location: "Austin, TX",
  constraints: "weeknights",
};

test("parseProfile accepts preview user id for opportunity preview", () => {
  const parsed = parseProfile("preview", body);
  assert.ok(!("error" in parsed));
  assert.equal(parsed.location, "Austin, TX");
});

test("opportunityCardsForProfile returns all templates with six live paths", () => {
  const parsed = parseProfile("preview", body);
  assert.ok(!("error" in parsed));
  const cards = opportunityCardsForProfile(parsed as Profile);
  assert.equal(cards.length, 9);
  assert.equal(cards.filter((c) => c.live).length, 6);
  const home = cards.find((c) => c.id === "home-services");
  assert.ok(home?.live);
  assert.match(String(home && "summary" in home ? home.summary : ""), /Austin/i);
  const clip = cards.find((c) => c.id === "content-clipping");
  assert.ok(clip?.live);
  assert.ok(clip && "riskLabel" in clip && clip.riskLabel);
  const gov = cards.find((c) => c.id === "gov-contract-broker");
  assert.equal(gov?.live, false);
});