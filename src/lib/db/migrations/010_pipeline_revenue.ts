/** Lead pipeline columns and append-only revenue ledger (Stripe-ready sources). */
export const migration010PipelineRevenue = {
  version: "010_pipeline_revenue",
  sql: `
ALTER TABLE leads ADD COLUMN stage TEXT NOT NULL DEFAULT 'new';
ALTER TABLE leads ADD COLUMN deal_value_cents BIGINT;
ALTER TABLE leads ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
ALTER TABLE leads ADD COLUMN stage_updated_at BIGINT NOT NULL DEFAULT 0;
ALTER TABLE leads ADD COLUMN won_at BIGINT;

UPDATE leads SET stage_updated_at = created_at WHERE stage_updated_at = 0;

CREATE TABLE IF NOT EXISTS revenue_ledger (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  amount_cents BIGINT NOT NULL,
  currency TEXT NOT NULL,
  source TEXT NOT NULL,
  ref_type TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  recorded_at BIGINT NOT NULL,
  agent_id TEXT
);

CREATE INDEX IF NOT EXISTS revenue_ledger_business ON revenue_ledger (business_id, recorded_at);

CREATE UNIQUE INDEX IF NOT EXISTS revenue_ledger_pipeline_won_ref ON revenue_ledger (business_id, source, ref_type, ref_id)
  WHERE source = 'pipeline_won';
`,
} as const;