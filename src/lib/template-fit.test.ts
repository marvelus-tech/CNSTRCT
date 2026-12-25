import assert from "node:assert/strict";
import test from "node:test";

import { parseProfile } from "./profile";
import {
  constructAllowedForTemplate,
  evaluateTemplateFit,
  recommendedTemplateId,
  resolveTemplateFit,
  sortedEligibleLiveIds,
} from "./template-fit";
import type { Capital, Profile, Space, Trades } from "./types";

const baseBody = {
  interests: "woodworking",
  skills: "talking to neighbors",
  hasIdea: true,
  ideaText: "a cookie stand",
  space: "corner" as Space,
  capital: "none" as Capital,
  trades: "maybe" as Trades,
  location: "Austin, TX",
  country: "US",
  constraints: "weeknights",
};

function profile(
  overrides: Partial<{
    space: Space;
    capital: Capital;
    trades: Trades;
    interests: string;
    skills: string;
    hasIdea: boolean;
    ideaText: string;
    location: string;
    constraints: string;
  }> = {},
): Profile {
  const parsed = parseProfile("test-user", { ...baseBody, ...overrides });
  assert.ok(!("error" in parsed));
  return parsed;
}

test("home-services excluded when trades is no", () => {
  const fit = evaluateTemplateFit(profile({ trades: "no" }));
  const row = fit.find((entry) => entry.templateId === "home-services");
  assert.equal(row?.status, "excluded");
  assert.match(String(row?.reason), /contractors/i);
});

test("liquidation and ship-flip excluded when capital is none with garage space", () => {
  const fit = evaluateTemplateFit(profile({ space: "garage", capital: "none" }));
  const liquidation = fit.find((entry) => entry.templateId === "liquidation-reseller");
  const ship = fit.find((entry) => entry.templateId === "marketplace-ship-flip");
  assert.equal(liquidation?.status, "excluded");
  assert.equal(ship?.status, "excluded");
});

test("liquidation and ship-flip excluded when space is none", () => {
  const fit = evaluateTemplateFit(profile({ space: "none" }));
  assert.equal(fit.find((e) => e.templateId === "liquidation-reseller")?.status, "excluded");
  assert.equal(fit.find((e) => e.templateId === "marketplace-ship-flip")?.status, "excluded");
});

test("garage and capital ranks liquidation highly", () => {
  const fit = resolveTemplateFit(profile({ space: "garage", capital: "100-500", trades: "yes" }));
  const order = sortedEligibleLiveIds(fit);
  assert.equal(order[0], "liquidation-reseller");
});

test("recommendedId only when top score beats second", () => {
  const fit = resolveTemplateFit(profile({ space: "garage", capital: "100-500", trades: "yes" }));
  const recommended = recommendedTemplateId(fit);
  assert.equal(recommended, "liquidation-reseller");
});

test("resolveTemplateFit never leaves zero eligible live paths", () => {
  const fit = resolveTemplateFit(
    profile({ space: "none", capital: "none", trades: "no" }),
  );
  const eligible = fit.filter((row) => row.status === "eligible");
  assert.ok(eligible.length >= 1);
});

test("constructAllowedForTemplate mirrors exclusions", () => {
  const p = profile({ trades: "no" });
  const denied = constructAllowedForTemplate(p, "home-services");
  assert.equal(denied.ok, false);
  if (!denied.ok) assert.match(denied.reason, /contractors/i);
  assert.equal(constructAllowedForTemplate(p, "content-clipping").ok, true);
});