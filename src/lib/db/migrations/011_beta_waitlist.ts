/** Public waitlist capture and private-beta allowlist emails. */
export const migration011BetaWaitlist = {
  version: "011_beta_waitlist",
  sql: `
CREATE TABLE IF NOT EXISTS waitlist_entries (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  vertical_interest TEXT NOT NULL DEFAULT '',
  source_page TEXT NOT NULL DEFAULT '',
  created_at BIGINT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS waitlist_entries_email ON waitlist_entries (email);

CREATE TABLE IF NOT EXISTS beta_allowlist (
  email TEXT PRIMARY KEY,
  added_at BIGINT NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);
`,
} as const;