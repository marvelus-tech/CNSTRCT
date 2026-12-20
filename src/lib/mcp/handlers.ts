import { assertBetaConstructAccess, BETA_PRIVATE_CODE, betaGatingEnabled, isOnBetaAllowlist } from "@/lib/beta-access";
import { authMode } from "@/lib/auth-mode";
import { enqueue, ownerCanMessage } from "@/lib/agent/loop";
import { openDesk } from "@/lib/agent/provision";
import { kickProvisioningAfterBusinessCreate, provisionSummary, retryProvisioning, runProvisioningWorkerPass } from "@/lib/agent/provisioning";
import { queueRoutine } from "@/lib/agent/scheduler";
import { constructionAccess } from "@/lib/billing/access";
import { businessLimitForUser, getEntitlement } from "@/lib/billing/entitlements";
import { paymentsConfigured } from "@/lib/billing/config";
import { billingPublicState } from "@/lib/billing/policy";
import { PLANS } from "@/lib/billing/plans";
import { tokenMeterForUser } from "@/lib/billing/token-usage";
import { loadDesk } from "@/lib/desk";
import { redactAgentsForClient } from "@/lib/desk-redact";
import { opportunityPreviewForProfile } from "@/lib/opportunity-cards";
import { isValidTimeZone, normalizeTimeZone } from "@/lib/routine-schedule";
import { summarizeBusinessesForUser } from "@/lib/businesses-summary";
import { constructAllowedForTemplate } from "@/lib/template-fit";
import { TEMPLATES } from "@/lib/templates";
import {
  getAgent,
  getBusiness,
  getBusinessByCreateIdempotencyKey,
  getProfile,
  getRoutine,
  listAgents,
  listRows,
} from "@/lib/store";
import type { User } from "@/lib/types";
import { MCP_TOOL_NAMES } from "./catalog";

export type McpToolResult =
  | { ok: true; data: unknown }
  | { ok: false; status: number; message: string; code?: string };

export class McpToolDeniedError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 400, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function requireToolName(name: string): void {
  if (!MCP_TOOL_NAMES.has(name)) {
    throw new McpToolDeniedError(`Tool not available: ${name}`, 400, "tool_not_allowed");
  }
}

async function requireOwnedBusiness(userId: string, businessId: string) {
  const business = await getBusiness(businessId);
  if (!business || business.userId !== userId) {
    throw new McpToolDeniedError("Business not found.", 404);
  }
  return business;
}

async function orchestratorForBusiness(businessId: string) {
  const agents = await listAgents(businessId);
  const orchestrator = agents.find((agent) => agent.role === "orchestrator");
  if (!orchestrator) throw new McpToolDeniedError("Orchestrator not found.", 404);
  return orchestrator;
}

function textContent(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError: false,
  };
}

function errorContent(message: string, code?: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true,
    ...(code ? { _meta: { code } } : {}),
  };
}

export async function executeMcpTool(
  user: User,
  name: string,
  args: Record<string, unknown>,
): Promise<{ content: { type: "text"; text: string }[]; isError: boolean; structuredContent?: unknown; _meta?: Record<string, unknown> }> {
  requireToolName(name);

  try {
    const result = await runMcpTool(user, name, args);
    if (!result.ok) {
      return errorContent(result.message, result.code);
    }
    return textContent(result.data);
  } catch (err) {
    if (err instanceof McpToolDeniedError) {
      return errorContent(err.message, err.code);
    }
    const message = err instanceof Error ? err.message : "Tool failed.";
    return errorContent(message);
  }
}

async function runMcpTool(user: User, name: string, args: Record<string, unknown>): Promise<McpToolResult> {
  switch (name) {
    case "list_templates":
      return {
        ok: true,
        data: {
          templates: TEMPLATES.map((t) => ({
            id: t.id,
            live: t.live,
            title: t.title,
            pitch: t.pitch,
            riskLabel: t.riskLabel ?? null,
            capitalLabel: t.capitalLabel ?? null,
          })),
        },
      };

    case "get_session": {
      const onAllowlist = await isOnBetaAllowlist(user.email);
      const betaAccess = await assertBetaConstructAccess(user);
      return {
        ok: true,
        data: {
          authMode: authMode(),
          user: { id: user.id, email: user.email, name: user.name },
          betaGatingEnabled: betaGatingEnabled(),
          onBetaAllowlist: onAllowlist,
          canStartConstruct: betaAccess.ok,
          betaError: betaAccess.ok ? null : betaAccess.error,
          betaCode: betaAccess.ok ? null : (betaAccess.code ?? BETA_PRIVATE_CODE),
        },
      };
    }

    case "triage_preview": {
      const beta = await assertBetaConstructAccess(user);
      if (!beta.ok) {
        return { ok: false, status: 403, message: beta.error, code: beta.code ?? BETA_PRIVATE_CODE };
      }
      const profile = await getProfile(user.id);
      if (!profile) return { ok: false, status: 401, message: "Answer the triage first." };
      return { ok: true, data: opportunityPreviewForProfile(profile) };
    }

    case "list_businesses":
      return { ok: true, data: { businesses: await summarizeBusinessesForUser(user.id) } };

    case "get_business_status": {
      const businessId = String(args.businessId ?? "");
      if (!businessId) return { ok: false, status: 400, message: "businessId is required." };
      await requireOwnedBusiness(user.id, businessId);
      return { ok: true, data: await provisionSummary(businessId) };
    }

    case "get_business_team": {
      const businessId = String(args.businessId ?? "");
      if (!businessId) return { ok: false, status: 400, message: "businessId is required." };
      const desk = await loadDesk(user.id, businessId);
      if (!desk) return { ok: false, status: 404, message: "Business not found." };
      return {
        ok: true,
        data: {
          businessId,
          team: desk.agents.map((agent) => ({
            id: agent.id,
            role: agent.role,
            name: agent.name,
            title: agent.title,
            specialty: agent.specialty,
            status: agent.status,
            tools: agent.tools,
            routines: agent.routines.map((r) => ({
              id: r.id,
              name: r.name,
              enabled: r.enabled,
              scheduleLabel: r.scheduleLabel,
            })),
          })),
          tasks: desk.tasks,
        },
      };
    }

    case "get_audit_log": {
      const businessId = String(args.businessId ?? "");
      if (!businessId) return { ok: false, status: 400, message: "businessId is required." };
      const desk = await loadDesk(user.id, businessId);
      if (!desk) return { ok: false, status: 404, message: "Business not found." };
      return { ok: true, data: { businessId, audit: desk.audit } };
    }

    case "get_billing_status": {
      const configured = paymentsConfigured();
      const billing = billingPublicState();
      const paymentsMessage =
        billing.devBypassActive || configured ? null : "Payments are not configured yet.";
      const entitlement = await getEntitlement(user.id);
      const limits = await businessLimitForUser(user.id);
      const plan = entitlement ? PLANS[entitlement.planId] : null;
      const entitled = Boolean(entitlement) || billing.devBypassActive;
      const meter = await tokenMeterForUser(user.id);
      return {
        ok: true,
        data: {
          ...billing,
          configured,
          signedIn: true,
          entitled,
          canConstructWithoutPayment: billing.devBypassActive,
          planId: entitlement?.planId ?? (billing.devBypassActive ? "pro" : null),
          businessCount: limits.used,
          businessLimit: billing.devBypassActive ? PLANS.pro.maxBusinesses : limits.max,
          tokenCredits: meter.budget ?? plan?.tokenCredits ?? (billing.devBypassActive ? PLANS.pro.tokenCredits : null),
          tokensUsed: meter.used,
          tokensRemaining: meter.remaining,
          tokenCapReached: meter.atCap,
          usagePeriodEnd: meter.periodEnd,
          paymentsMessage,
        },
      };
    }

    case "create_business": {
      const beta = await assertBetaConstructAccess(user);
      if (!beta.ok) {
        return { ok: false, status: 403, message: beta.error, code: beta.code ?? BETA_PRIVATE_CODE };
      }
      const profile = await getProfile(user.id);
      if (!profile) return { ok: false, status: 401, message: "Answer the triage first." };

      const paid = await constructionAccess(user.id);
      if (!paid.ok) {
        return { ok: false, status: paid.status, message: paid.error, code: paid.code };
      }

      const templateId = String(args.templateId ?? "");
      const scheduleTimezone =
        typeof args.scheduleTimezone === "string" ? args.scheduleTimezone : undefined;
      const idempotencyKey = typeof args.idempotencyKey === "string" ? args.idempotencyKey.trim() : "";

      if (scheduleTimezone && !isValidTimeZone(scheduleTimezone)) {
        return { ok: false, status: 400, message: "That time zone is not valid." };
      }
      const tz = normalizeTimeZone(scheduleTimezone);

      const template = TEMPLATES.find((item) => item.id === templateId);
      if (!template?.live) {
        return { ok: false, status: 400, message: "That template is not live yet." };
      }

      const fit = constructAllowedForTemplate(profile, templateId);
      if (!fit.ok) return { ok: false, status: 400, message: fit.reason };

      if (idempotencyKey) {
        const existing = await getBusinessByCreateIdempotencyKey(user.id, idempotencyKey);
        if (existing) {
          const agents = await listAgents(existing.id);
          const provision = await provisionSummary(existing.id);
          return {
            ok: true,
            data: {
              businessId: existing.id,
              business: existing,
              agents: redactAgentsForClient(agents),
              sitePath: `/b/${existing.slug}`,
              provision,
              idempotent: true,
            },
          };
        }
      }

      const desk = await openDesk(user.id, profile, templateId, idempotencyKey || null, tz);
      kickProvisioningAfterBusinessCreate();
      const provision = await provisionSummary(desk.business.id);
      return {
        ok: true,
        data: {
          businessId: desk.business.id,
          business: desk.business,
          agents: redactAgentsForClient(desk.agents),
          sitePath: `/b/${desk.business.slug}`,
          provision,
        },
      };
    }

    case "message_bizzie": {
      const businessId = String(args.businessId ?? "");
      const text = String(args.text ?? "").trim();
      if (!businessId || !text) return { ok: false, status: 400, message: "businessId and text are required." };
      await requireOwnedBusiness(user.id, businessId);
      const orchestrator = await orchestratorForBusiness(businessId);
      if (!ownerCanMessage(orchestrator)) {
        return { ok: false, status: 403, message: "Message the orchestrator only." };
      }
      await enqueue(orchestrator.id, { type: "user", text });
      return { ok: true, data: { ok: true, agentId: orchestrator.id, rows: await listRows(orchestrator.id) } };
    }

    case "queue_routine": {
      const businessId = String(args.businessId ?? "");
      const routineId = String(args.routineId ?? "");
      if (!businessId || !routineId) {
        return { ok: false, status: 400, message: "businessId and routineId are required." };
      }
      await requireOwnedBusiness(user.id, businessId);
      const routine = await getRoutine(routineId);
      if (!routine) return { ok: false, status: 404, message: "Routine not found." };
      const agent = await getAgent(routine.agentId);
      if (!agent || agent.businessId !== businessId || agent.userId !== user.id) {
        return { ok: false, status: 404, message: "Routine not found." };
      }
      await queueRoutine(routine.id, { trigger: "owner" });
      return { ok: true, data: { ok: true, routineId: routine.id, agentId: agent.id } };
    }

    case "retry_setup": {
      const businessId = String(args.businessId ?? "");
      if (!businessId) return { ok: false, status: 400, message: "businessId is required." };
      await requireOwnedBusiness(user.id, businessId);
      const resetAttempts = args.resetAttempts === false ? false : true;
      const retried = await retryProvisioning(businessId, { resetAttempts });
      if (retried > 0) await runProvisioningWorkerPass();
      const summary = await provisionSummary(businessId);
      return { ok: true, data: { ...summary, retriedJobs: retried } };
    }

    default:
      return { ok: false, status: 400, message: `Tool not available: ${name}`, code: "tool_not_allowed" };
  }
}

/** Reject v1-disallowed tool names before they reach handlers (defense in depth). */
export function assertAllowedToolName(name: string): void {
  requireToolName(name);
}