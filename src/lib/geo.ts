import { defaultMarketFields, marketForCountry, normalizeCountryCode } from "./market";

export type GeoSnapshot = {
  city: string | null;
  countryCode: string | null;
  region: string | null;
  timezone: string | null;
  detected: boolean;
};

function headerValue(headers: Headers, name: string): string | null {
  const raw = headers.get(name);
  if (!raw) return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Vercel sends city names percent-encoded (e.g. Los%20Angeles). */
export function decodeGeoCity(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    return decodeURIComponent(raw.replace(/\+/g, " ")).trim() || null;
  } catch {
    return raw.trim() || null;
  }
}

export function geoFromHeaders(headers: Headers): GeoSnapshot {
  const city = decodeGeoCity(headerValue(headers, "x-vercel-ip-city"));
  const countryCode = normalizeCountryCode(headerValue(headers, "x-vercel-ip-country"));
  const region = headerValue(headers, "x-vercel-ip-country-region");
  const timezone = headerValue(headers, "x-vercel-ip-timezone");
  const detected = Boolean(countryCode || city || timezone);
  return { city, countryCode, region, timezone, detected };
}

export function geoPrefillForTriage(geo: GeoSnapshot): {
  country: string;
  city: string;
  currency: string;
  timezone: string;
} | null {
  if (!geo.detected && !geo.countryCode) return null;
  const country = geo.countryCode ?? "INT";
  const fields = defaultMarketFields(country, geo.timezone);
  const market = marketForCountry(country);
  return {
    country: fields.country,
    city: geo.city ?? "",
    currency: fields.currency,
    timezone: geo.timezone ?? market.defaultTimezone,
  };
}