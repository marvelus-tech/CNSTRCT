import type { Profile } from "./types";

export type MarketDefinition = {
  countryCode: string;
  countryName: string;
  currency: string;
  defaultTimezone: string;
  tradeSingular: string;
  tradePlural: string;
  localProLabel: string;
  /** Agent research only. Not for customer-facing copy. */
  marketplaces: string[];
};

const FALLBACK: MarketDefinition = {
  countryCode: "INT",
  countryName: "International",
  currency: "USD",
  defaultTimezone: "UTC",
  tradeSingular: "contractor",
  tradePlural: "contractors",
  localProLabel: "local pro",
  marketplaces: ["Facebook Marketplace", "local classifieds", "eBay"],
};

/** ISO-2 catalog keyed by uppercase country code. */
export const MARKETS: Record<string, MarketDefinition> = {
  US: {
    countryCode: "US",
    countryName: "United States",
    currency: "USD",
    defaultTimezone: "America/New_York",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Craigslist", "OfferUp", "eBay"],
  },
  CA: {
    countryCode: "CA",
    countryName: "Canada",
    currency: "CAD",
    defaultTimezone: "America/Toronto",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Kijiji", "eBay Canada"],
  },
  AU: {
    countryCode: "AU",
    countryName: "Australia",
    currency: "AUD",
    defaultTimezone: "Australia/Sydney",
    tradeSingular: "tradie",
    tradePlural: "tradies",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Gumtree", "eBay Australia"],
  },
  NZ: {
    countryCode: "NZ",
    countryName: "New Zealand",
    currency: "NZD",
    defaultTimezone: "Pacific/Auckland",
    tradeSingular: "tradie",
    tradePlural: "tradies",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Trade Me"],
  },
  GB: {
    countryCode: "GB",
    countryName: "United Kingdom",
    currency: "GBP",
    defaultTimezone: "Europe/London",
    tradeSingular: "tradesperson",
    tradePlural: "tradespeople",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Gumtree UK", "eBay UK"],
  },
  IE: {
    countryCode: "IE",
    countryName: "Ireland",
    currency: "EUR",
    defaultTimezone: "Europe/Dublin",
    tradeSingular: "tradesperson",
    tradePlural: "tradespeople",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "DoneDeal", "eBay Ireland"],
  },
  SG: {
    countryCode: "SG",
    countryName: "Singapore",
    currency: "SGD",
    defaultTimezone: "Asia/Singapore",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Carousell", "eBay"],
  },
  DE: {
    countryCode: "DE",
    countryName: "Germany",
    currency: "EUR",
    defaultTimezone: "Europe/Berlin",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Kleinanzeigen", "eBay"],
  },
  FR: {
    countryCode: "FR",
    countryName: "France",
    currency: "EUR",
    defaultTimezone: "Europe/Paris",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Le Bon Coin", "eBay"],
  },
  NL: {
    countryCode: "NL",
    countryName: "Netherlands",
    currency: "EUR",
    defaultTimezone: "Europe/Amsterdam",
    tradeSingular: "contractor",
    tradePlural: "contractors",
    localProLabel: "local pro",
    marketplaces: ["Facebook Marketplace", "Marktplaats", "eBay"],
  },
};

export const COUNTRY_SELECT_OPTIONS = Object.values(MARKETS)
  .map((m) => ({ value: m.countryCode, label: m.countryName }))
  .sort((a, b) => a.label.localeCompare(b.label));

export function normalizeCountryCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  if (!code) return null;
  if (code === "UK") return "GB";
  return code;
}

export function marketForCountry(countryCode: string | null | undefined): MarketDefinition {
  const normalized = normalizeCountryCode(countryCode);
  if (normalized && MARKETS[normalized]) return MARKETS[normalized]!;
  return { ...FALLBACK };
}

export function isKnownCountryCode(countryCode: string): boolean {
  const normalized = normalizeCountryCode(countryCode);
  return Boolean(normalized && MARKETS[normalized]);
}

export function marketFromProfile(profile: Pick<Profile, "country" | "currency" | "timezone">): MarketDefinition {
  const base = marketForCountry(profile.country ?? "INT");
  return {
    ...base,
    currency: profile.currency?.trim() || base.currency,
  };
}

export function defaultMarketFields(countryCode: string, timezoneHint?: string | null) {
  const normalized = normalizeCountryCode(countryCode);
  const known = Boolean(normalized && MARKETS[normalized]);
  const market = marketForCountry(countryCode);
  return {
    country: known && normalized ? normalized : "INT",
    currency: market.currency,
    timezone: timezoneHint?.trim() || market.defaultTimezone,
  };
}

export type MarketContext = {
  city: string;
  businessName: string;
  countryCode: string;
  countryName: string;
  currency: string;
  timezone: string;
  tradeSingular: string;
  tradePlural: string;
  localProLabel: string;
  marketplaces: string[];
};

export function buildMarketContext(input: {
  profile: Profile;
  city: string;
  businessName: string;
}): MarketContext {
  const market = marketFromProfile(input.profile);
  return {
    city: input.city,
    businessName: input.businessName,
    countryCode: market.countryCode,
    countryName: market.countryName,
    currency: input.profile.currency || market.currency,
    timezone: input.profile.timezone || market.defaultTimezone,
    tradeSingular: market.tradeSingular,
    tradePlural: market.tradePlural,
    localProLabel: market.localProLabel,
    marketplaces: [...market.marketplaces],
  };
}

export function marketContextBlurb(ctx: MarketContext): string {
  return [
    `Market: ${ctx.city}, ${ctx.countryName} (${ctx.countryCode}).`,
    `Currency: ${ctx.currency}. Time zone: ${ctx.timezone}.`,
    `Local trade wording: ${ctx.tradeSingular} / ${ctx.tradePlural}; say "${ctx.localProLabel}" in customer copy.`,
    `Research channels: ${ctx.marketplaces.join(", ")}.`,
  ].join(" ");
}

export function tradeExclusionLine(profile: Profile): string {
  const market = marketFromProfile(profile);
  return `You said you do not want to work with ${market.tradePlural}.`;
}