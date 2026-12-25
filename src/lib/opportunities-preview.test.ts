import assert from "node:assert/strict";
import test from "node:test";

import { opportunityPreviewForProfile } from "./opportunity-cards";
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
  country: "US",
  constraints: "weeknights",
};

test("parseProfile accepts preview user id for opportunity preview", () => {
  const parsed = parseProfile("preview", body);
  assert.ok(!("error" in parsed));
  assert.equal(parsed.location, "Austin, TX");
});

test("opportunityPreviewForProfile filters live paths and keeps soon templates", () => {
  const parsed = parseProfile("preview", body);
  assert.ok(!("error" in parsed));
  const preview = opportunityPreviewForProfile(parsed as Profile);
  const live = preview.cards.filter((c) => c.live);
  const soon = preview.cards.filter((c) => !c.live);
  assert.equal(live.length, 4);
  assert.equal(soon.length, 3);
  assert.equal(preview.cards.length, 7);
  const ship = preview.excluded.find((c) => c.id === "marketplace-ship-flip");
  assert.ok(ship?.reason);
  assert.ok(preview.excluded.some((row) => row.id === "liquidation-reseller"));
  const clip = live.find((c) => c.id === "content-clipping");
  assert.ok(clip?.live);
  assert.ok(clip && "riskLabel" in clip && clip.riskLabel);
  const gov = soon.find((c) => c.id === "gov-contract-broker");
  assert.equal(gov?.live, false);
  assert.ok(gov?.capitalLabel && gov?.riskLabel);
  for (const templateId of ["mobile-detailing", "estate-clearance"] as const) {
    const row = soon.find((c) => c.id === templateId);
    assert.ok(row?.capitalLabel && row?.riskLabel, `${templateId} should expose capital and risk chips`);
  }
  assert.equal(preview.consultationRecommended, true);
  assert.equal(preview.consultationMode, "redirect");
  assert.ok(preview.triageSummaryForIntake.includes("cookie stand"));
});

test("opportunityPreviewForProfile excludes home-services when trades is no", () => {
  const parsed = parseProfile("preview", { ...body, trades: "no" });
  assert.ok(!("error" in parsed));
  const preview = opportunityPreviewForProfile(parsed as Profile);
  const liveIds = preview.cards.filter((c) => c.live).map((c) => c.id);
  assert.equal(liveIds.includes("home-services"), false);
  assert.ok(preview.excluded.some((row) => row.id === "home-services"));
});

test("opportunityPreviewForProfile keeps consultation off for mapped flip idea", () => {
  const parsed = parseProfile("preview", {
    ...body,
    ideaText: "resell couches on Facebook marketplace",
  });
  assert.ok(!("error" in parsed));
  const preview = opportunityPreviewForProfile(parsed as Profile);
  assert.equal(preview.consultationMode, "none");
});