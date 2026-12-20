/** Shared workspace files (Pins, notes) keyed per business for serverless durability. */
export const migration012BusinessArtifacts = {
  version: "012_business_artifacts",
  sql: `
CREATE TABLE IF NOT EXISTS business_artifacts (
  business_id TEXT NOT NULL,
  path TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (business_id, path)
);

CREATE INDEX IF NOT EXISTS business_artifacts_business ON business_artifacts (business_id);
`,
} as const;