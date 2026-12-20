import {
  composioConfigured,
  computerState,
  connectionState,
  GMAIL_SEND_SLUG,
  orgoConfigured,
  type ConnectionState,
} from "./agent/adapters";
import { buildOwnerIntegrationRows, ownerIntegrationsScopeNote } from "@/lib/owner-integrations";

export type AgentCapabilityConnection = {
  id: "agent_mail" | "agent_pay" | "agent_phone";
  state: ConnectionState | "coming_soon";
  summary: string;
};
import { mapSeq } from "./seq";
import { COMPUTER_LIMIT_SECONDS, TOKEN_LIMIT } from "./agent/limits";
import { getModelProviderSummary, modelMode } from "./agent/model";
import { mapProvisionProgress, orgoSpecialistToolsReady } from "./agent/provision-progress";
import { ensureTeamShape } from "./agent/provision";
import { ensureWorkspaceBooted } from "./agent/desk-boot";
import { readFlipPackForAgents } from "./flip-pack-sandbox";
import { computerSnapshot, lastOrgoShellError } from "./agent/sandbox";
import { listWorkspacePins } from "./workspace-pins-server";
import {
  getBusiness,
  getBusinessForUser,
  getProfile,
  getProvisioningJobsForBusiness,
  getUser,
  listAudit,
  listConnections,
  getPipelineSummary,
  listLeads,
  listRevenueLedger,
  listRoutines,
  listRows,
  listTasks,
  upsertConnection,
} from "./store";

export async function loadDesk(userId: string, businessId?: string) {
  const user = await getUser(userId);
  if (!user) return null;
  const profile = await getProfile(userId);
  const loaded = businessId ? await getBusiness(businessId) : await getBusinessForUser(userId);
  const business = loaded && (!businessId || loaded.userId === userId) ? loaded : null;
  if (businessId && !business) return null;
  if (business) await ensureWorkspaceBooted(business.id);
  const agents = business
    ? await mapSeq(await ensureTeamShape(business.id), async (agent) => ({
        ...agent,
        tools: agent.tools,
        rows: await listRows(agent.id),
        routines: await listRoutines(agent.id),
        computer: await computerSnapshot(agent.id),
      }))
    : [];
  if (business && !(await listConnections(business.id)).some((item) => item.toolkit === "gmail")) {
    await upsertConnection({ businessId: business.id, toolkit: "gmail", status: "not_configured", connectedAccountId: null });
  }
  const keySet = composioConfigured();
  const orgoKey = orgoConfigured();
  const provisionJobs = business
    ? (await getProvisioningJobsForBusiness(business.id)).map((job) => ({
        provider: job.provider,
        status: job.status,
      }))
    : [];
  const provisionStatus = business?.provisionStatus ?? "pending";
  const progress = mapProvisionProgress(provisionStatus, provisionJobs);
  const orgoToolsReady = orgoSpecialistToolsReady(provisionJobs);
  const deskConnectionsBase = {
    composioConfigured: keySet,
    apps: business
      ? (await listConnections(business.id)).map((item) => ({
          toolkit: item.toolkit,
          state: connectionState({
            keySet,
            connectedAccountId: item.connectedAccountId,
            storedStatus: item.status,
          }),
          connectedAccountId: item.connectedAccountId,
        }))
      : [],
  };
  const gmailConnected = deskConnectionsBase.apps.some(
    (item) => item.toolkit === "gmail" && item.state === "connected",
  );
  const specialistGmailTools = gmailConnected ? [GMAIL_SEND_SLUG] : [];
  const integrationsCtx = {
    business,
    composioConfigured: keySet,
    orgoConfigured: orgoKey,
    gmailApps: deskConnectionsBase.apps,
  };
  const scopeNote = business ? ownerIntegrationsScopeNote(integrationsCtx) : "";
  const pins = business ? await listWorkspacePins(agents, business.templateId) : [];
  const flipPack =
    business?.templateId === "marketplace-local-flip" ? await readFlipPackForAgents(agents, business.city) : null;
  const deskConnections = {
    ...deskConnectionsBase,
    scopes: (["orchestrator", "scout", "matcher"] as const).map((role) => ({
      role,
      session: "direct_tools",
      tools: role === "orchestrator" ? ([] as string[]) : specialistGmailTools,
      note: role === "orchestrator" ? "Orchestrator does not send mail." : scopeNote,
    })),
    agentCapabilities: (business
      ? [
          {
            id: "agent_mail",
            state: "not_configured",
            summary: "Dedicated inbox for your crew, separate from personal Gmail.",
          },
          {
            id: "agent_pay",
            state: "not_configured",
            summary: "Virtual card for approved agent purchases. API spend rails stay under Advanced.",
          },
          {
            id: "agent_phone",
            state: "coming_soon",
            summary: "Outbound line for confirmations and lead follow-up.",
          },
        ]
      : []) as AgentCapabilityConnection[],
    ownerIntegrations: business ? buildOwnerIntegrationRows(integrationsCtx) : [],
  };
  return {
    user,
    profile,
    business,
    agents,
    leads: business ? await listLeads(business.id) : [],
    pipelineSummary: business ? await getPipelineSummary(business.id) : null,
    revenueLedger: business ? await listRevenueLedger(business.id, 20) : [],
    tasks: business ? await listTasks(business.id) : [],
    audit: business ? await listAudit(business.id, 12) : [],
    pins,
    flipPack,
    connections: deskConnections,
    computers: agents.map((agent) => {
      const orgoProvisioned = Boolean(business?.orgoComputerId) && agent.role !== "orchestrator";
      const shellError = orgoProvisioned ? lastOrgoShellError(agent.computer.terminal) : null;
      return {
        agentId: agent.id,
        name: agent.name,
        role: agent.role,
        state:
          agent.role === "orchestrator"
            ? ("not_configured" as const)
            : business?.orgoComputerId
              ? shellError
                ? ("error" as const)
                : ("connected" as const)
              : computerState(null, orgoKey),
        orgoComputerId: agent.role === "orchestrator" ? null : business?.orgoComputerId ?? null,
        size: agent.role === "orchestrator" ? ("none" as const) : business?.orgoComputerId ? ("Medium" as const) : ("Small" as const),
        localNote:
          agent.role === "orchestrator"
            ? "Bizzie does not use a computer. Specialists share one workspace computer."
            : shellError
              ? `Remote shell error: ${shellError}. Commands did not fall back to a local sandbox.`
              : business?.orgoComputerId
                ? agent.computer.note?.replace(/\bOrgo\b/gi, "Shared workspace") ??
                  "Shared workspace computer."
                : agent.computer.note?.replace(/\bOrgo\b/gi, "Local sandbox") ?? "Local sandbox folder.",
        shellError,
        terminal: agent.computer.terminal,
        files: agent.computer.files,
        computerSeconds: agent.computerSeconds,
        tokensUsed: agent.tokensUsed,
      };
    }),
    modelMode: modelMode(),
    modelProvider: getModelProviderSummary(),
    composioConfigured: keySet,
    limits: { tokens: TOKEN_LIMIT, computerSeconds: COMPUTER_LIMIT_SECONDS },
    provisioning: business
      ? {
          provisionStatus,
          progress,
          orgoToolsReady,
        }
      : null,
  };
}

export type DeskPayload = NonNullable<Awaited<ReturnType<typeof loadDesk>>>;
