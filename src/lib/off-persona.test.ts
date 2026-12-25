import assert from "node:assert/strict";
import test from "node:test";

import {
  classifyOffPersona,
  ideaMatchesLiveTemplate,
  normalizeIdeaText,
} from "./off-persona";
import { parseProfile } from "./profile";
import type { Profile } from "./types";

function profile(overrides: Record<string, unknown> = {}): Profile {
  const parsed = parseProfile("preview", {
    interests: "woodworking",
    skills: "talking to neighbors",
    hasIdea: true,
    ideaText: "a cookie stand",
    space: "corner",
    capital: "none",
    trades: "maybe",
    location: "Austin, TX",
    country: "US",
    constraints: "",
    ...overrides,
  });
  assert.ok(!("error" in parsed));
  return parsed as Profile;
}

test("normalizeIdeaText strips punctuation", () => {
  assert.equal(normalizeIdeaText("B2B payroll SaaS!"), "b2b payroll saas");
});

test("ideaMatchesLiveTemplate maps known verticals", () => {
  assert.equal(ideaMatchesLiveTemplate("resell on Facebook marketplace"), true);
  assert.equal(ideaMatchesLiveTemplate("clip TikToks for creators"), true);
  assert.equal(ideaMatchesLiveTemplate("match plumbers in Austin"), true);
  assert.equal(ideaMatchesLiveTemplate("orthodontic SaaS platform"), false);
  assert.equal(ideaMatchesLiveTemplate("cookie stand"), false);
});

test("classifyOffPersona redirects for off-template idea", () => {
  const result = classifyOffPersona(profile());
  assert.equal(result.consultationRecommended, true);
  assert.equal(result.consultationMode, "redirect");
  assert.ok(result.reasons.includes("idea_off_template"));
});

test("classifyOffPersona does not redirect for mapped flipping idea", () => {
  const result = classifyOffPersona(
    profile({ ideaText: "resell furniture on Facebook marketplace", hasIdea: true }),
  );
  assert.equal(result.consultationRecommended, false);
  assert.equal(result.consultationMode, "none");
});

test("classifyOffPersona redirects for SaaS idea with hasIdea", () => {
  const result = classifyOffPersona(
    profile({ ideaText: "B2B payroll SaaS for dentists", interests: "software" }),
  );
  assert.equal(result.consultationMode, "redirect");
  assert.ok(result.reasons.includes("vertical_not_in_catalog"));
});