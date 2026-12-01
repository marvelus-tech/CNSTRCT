export type IntegrationId = "orgo" | "treg" | "composio" | "llm" | "supabase";

export type IntegrationRow = {
  id: IntegrationId;
  label: string;
  configured: boolean;
  vercelEnvNames: string[];
  capability: string;
};

export type IntegrationPublicState = {
  deployment: "production" | "preview" | "development";
  integrations: IntegrationRow[];
  pending: IntegrationId[];
  readinessGaps: IntegrationId[];
  showReadinessBanner: boolean;
  bannerMessage: string | null;
};