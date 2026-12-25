import { defaultMarketFields, isKnownCountryCode, marketForCountry, normalizeCountryCode } from "./market";
import type { Capital, Profile, Space, Trades } from "./types";

const SPACES: Space[] = ["none", "corner", "spare-room", "garage"];
const CAPITALS: Capital[] = ["none", "under-100", "100-500", "more"];
const TRADES: Trades[] = ["yes", "no", "maybe"];

function text(value: unknown, max = 280) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function hydrateProfile(row: Profile): Profile {
  const countryRaw = text(row.country, 8).toUpperCase() || "INT";
  const country = isKnownCountryCode(countryRaw) ? normalizeCountryCode(countryRaw)! : "INT";
  const market = marketForCountry(country);
  return {
    ...row,
    country,
    currency: text(row.currency, 8) || market.currency,
    timezone: text(row.timezone, 64) || market.defaultTimezone,
  };
}

export function parseProfile(userId: string, body: unknown): Profile | { error: string } {
  if (!body || typeof body !== "object") return { error: "Missing answers." };
  const input = body as Record<string, unknown>;
  const space = text(input.space) as Space;
  const capital = text(input.capital) as Capital;
  const trades = text(input.trades) as Trades;
  const location = text(input.location, 80);
  const countryInput = text(input.country, 8).toUpperCase();
  if (!SPACES.includes(space) || !CAPITALS.includes(capital) || !TRADES.includes(trades)) {
    return { error: "Choose one of the listed answers." };
  }
  if (location.length < 2) return { error: "Add a city or region." };
  if (!countryInput || !isKnownCountryCode(countryInput)) {
    return { error: "Choose your country." };
  }
  const country = normalizeCountryCode(countryInput)!;
  const marketDefaults = defaultMarketFields(country, typeof input.timezone === "string" ? input.timezone : null);
  const interests = text(input.interests);
  const skills = text(input.skills);
  if (interests.length < 2 || skills.length < 2) return { error: "Tell us a little about your interests and skills." };
  return hydrateProfile({
    userId,
    interests,
    skills,
    hasIdea: input.hasIdea === true || input.hasIdea === "yes",
    ideaText: text(input.ideaText, 160),
    space,
    capital,
    trades,
    location,
    country: marketDefaults.country,
    currency: text(input.currency, 8) || marketDefaults.currency,
    timezone: text(input.timezone, 64) || marketDefaults.timezone,
    constraints: text(input.constraints, 240),
  });
}