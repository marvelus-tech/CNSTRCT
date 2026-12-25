import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { openDesk } from "./agent/provision";
import { parseProfile } from "./profile";
import { createUser, getBusiness, getProfile, saveProfile } from "./store";

describe("profile market persistence", () => {
  test("parseProfile stamps currency and timezone from country", () => {
    const parsed = parseProfile("u1", {
      interests: "diy",
      skills: "sales",
      hasIdea: false,
      space: "corner",
      capital: "none",
      trades: "yes",
      country: "GB",
      location: "Leeds",
      constraints: "",
    });
    assert.ok(!("error" in parsed));
    if ("error" in parsed) return;
    assert.equal(parsed.country, "GB");
    assert.equal(parsed.currency, "GBP");
    assert.equal(parsed.timezone, "Europe/London");
  });

  test("openDesk copies profile market fields onto the business", async () => {
    const user = await createUser({ email: "market@test.local", name: "Market Tester" });
    const body = parseProfile(user.id, {
      interests: "neighbors",
      skills: "matching",
      hasIdea: false,
      space: "none",
      capital: "under-100",
      trades: "yes",
      country: "AU",
      location: "Brisbane",
      constraints: "",
    });
    assert.ok(!("error" in body));
    if ("error" in body) return;
    await saveProfile(body);
    const desk = await openDesk(user.id, body, "home-services", null, null);
    const stored = await getBusiness(desk.business.id);
    assert.equal(stored?.country, "AU");
    assert.equal(stored?.currency, "AUD");
    assert.equal(stored?.scheduleTimezone, "Australia/Sydney");
    const roundTrip = await getProfile(user.id);
    assert.equal(roundTrip?.currency, "AUD");
  });
});