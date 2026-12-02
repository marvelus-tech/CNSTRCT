/** Deployment integration snapshot (no secret values). Import from server components and API routes only. */

import { composioConfigured, orgoConfigured, supabaseConfigured, tregConfigured } from "@/lib/agent/adapters";
import { modelMode } from "@/lib/agent/model";
import { billingDeployment } from "@/lib/billing/policy";
import type { IntegrationId, IntegrationPublicState, IntegrationRow } from "@/lib/deployment-integrations-types";

export type { IntegrationId, IntegrationPublicState, IntegrationRow } from "@/lib/deployment-integrations-types";

function llmConfigured(): boolean {
  return modelMode() !== "mock";
}

export function integrationRows(): IntegrationRow[] {
  return [
    {
      id: "supabase",
      label: "Supabase sign-in",
      configured: supabaseConfigured(),
      vercelEnvNames: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
      capability: "Magic-link auth instead of demo cookies",
    },
    {
      id: "orgo",
      label: "Orgo Linux workspace",
      configured: orgoConfigured(),
      vercelEnvNames: ["ORGO_API_KEY"],
      capability: "Real cloud sandbox per business",
    },
    {
      id: "treg",
      label: "Treg credentials",
      configured: tregConfigured(),
      vercelEnvNames: ["TREG_TOKEN", "TREG_ORG_ID"],
      capability:
        "Server keys for prospecting APIs (does not mean each business finished Treg provisioning)",
    },
    {
      id: "composio",
      label: "Composio connections",
      configured: composioConfigured(),
      vercelEnvNames: ["COMPOSIO_API_KEY"],
      capability: "OAuth to Gmail and other owner integrations",
    },
    {
      id: "llm",
      label: "Live agent model",
      configured: llmConfigured(),
      vercelEnvNames: ["XAI_API_KEY", "OPENAI_API_KEY"],
      capability: "Grok or OpenAI instead of scripted demo replies",
    },
  ];
}

/** IDs that block product features until keys land (Orgo already on prod). */
const READINESS_GAP_IDS: IntegrationId[] = ["treg", "composio", "llm"];

export function integrationPublicState(): IntegrationPublicState {
  const deployment = billingDeployment();
  const integrations = integrationRows();
  const pending = integrations.filter((row) => !row.configured).map((row) => row.id);
  const readinessGaps = READINESS_GAP_IDS.filter((id) => pending.includes(id));
  const showReadinessBanner =
    deployment === "production" && readinessGaps.length > 0;
  const bannerMessage = showReadinessBanner
    ? `Some platform keys are not on Production yet: ${readinessGaps
        .map((id) => integrations.find((row) => row.id === id)?.label ?? id)
        .join(", ")}. Workspaces still open; affected tools stay in demo or skipped mode until keys are added and you redeploy.`
    : null;
  return {
    deployment,
    integrations,
    pending,
    readinessGaps,
    showReadinessBanner,
    bannerMessage,
  };
}