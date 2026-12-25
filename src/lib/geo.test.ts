import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { decodeGeoCity, geoFromHeaders, geoPrefillForTriage } from "./geo";
import { marketForCountry } from "./market";

describe("geo", () => {
  test("decodeGeoCity percent-decodes and preserves spaces", () => {
    assert.equal(decodeGeoCity("Los%20Angeles"), "Los Angeles");
    assert.equal(decodeGeoCity("Melbourne"), "Melbourne");
    assert.equal(decodeGeoCity(null), null);
  });

  test("geoFromHeaders maps Vercel geo headers", () => {
    const headers = new Headers({
      "x-vercel-ip-city": "Austin",
      "x-vercel-ip-country": "US",
      "x-vercel-ip-country-region": "TX",
      "x-vercel-ip-timezone": "America/Chicago",
    });
    const geo = geoFromHeaders(headers);
    assert.equal(geo.city, "Austin");
    assert.equal(geo.countryCode, "US");
    assert.equal(geo.region, "TX");
    assert.equal(geo.timezone, "America/Chicago");
    assert.equal(geo.detected, true);
  });

  test("missing headers are graceful without a default city", () => {
    const geo = geoFromHeaders(new Headers());
    assert.equal(geo.detected, false);
    assert.equal(geo.city, null);
    assert.equal(geo.countryCode, null);
    assert.equal(geoPrefillForTriage(geo), null);
  });

  test("geoPrefillForTriage wires market defaults", () => {
    const prefill = geoPrefillForTriage({
      city: "Sydney",
      countryCode: "AU",
      region: "NSW",
      timezone: null,
      detected: true,
    });
    assert.ok(prefill);
    assert.equal(prefill.country, "AU");
    assert.equal(prefill.city, "Sydney");
    assert.equal(prefill.currency, marketForCountry("AU").currency);
    assert.equal(prefill.timezone, marketForCountry("AU").defaultTimezone);
  });
});