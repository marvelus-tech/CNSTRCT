/** Country, currency, and timezone on profiles; country and currency on businesses. */
export const migration013ProfileMarket = {
  version: "013_profile_market",
  sql: `
ALTER TABLE profiles ADD COLUMN country TEXT NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
ALTER TABLE profiles ADD COLUMN timezone TEXT NOT NULL DEFAULT 'UTC';

ALTER TABLE businesses ADD COLUMN country TEXT NOT NULL DEFAULT '';
ALTER TABLE businesses ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
`,
} as const;