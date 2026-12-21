import fs from "node:fs";
import path from "node:path";
import { COMPUTER_LIMIT_SECONDS, SECONDS_PER_COMPUTER_CALL } from "./limits";
import { addUsage, getAgent, listAgents, listLeads, recordAudit, updateLeadPipeline } from "../store";
import { delegateToolDescription, resolveDelegateRole } from "./team";
import type { LeadStage } from "../types";
import { deliverComposioSend } from "./adapters";
import type { ToolContext } from "./contracts";
import type { Agent } from "../types";
import {
  checkGmailConnection,
  checkPlatformConnection,
  gmailConnectedAccountId,
  isPlatformTool,
  platformToolDef,
  platformToolSchemas,
} from "./platform-tools";
import { newId } from "../ids";
import { runProspectCall } from "./treg-prospect";
import { orgoConfigured } from "./adapters";
import { orgo, OrgoError } from "./orgo";
import { runWebResearch } from "./web-research";
import { runWebSearch } from "./web-search";
import { upsertBusinessArtifact } from "../store";
import {
  ensureWorkspace,
  execInSandbox,
  listSandboxFiles,
  readSandboxFile,
  readTerminal,
  writeSandboxFile,
} from "./sandbox";

export interface ToolOutcome {
  output: string;
  summary: string;
  status: "done" | "error" | "connection_required";
  computer: boolean;
  handoff?: { role: string; task: string };
  connection?: import("./platform-tools").ConnectionRequiredPayload;
  composioLogId?: string;
}

const SCHEMAS = [
  { type: "function", function: { name: "shell", description: "Run a sandboxed command. The built-in tradie search lists local leads. Network commands are blocked.", parameters: { type: "object", properties: { command: { type: "string" } }, required: ["command"] } } },
  { type: "function", function: { name: "write_file", description: "Write a text file inside your computer.", parameters: { type: "object", properties: { path: { type: "string" }, content: { type: "string" } }, required: ["path", "content"] } } },
  { type: "function", function: { name: "read_file", description: "Read a file on your computer.", parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] } } },
  { type: "function", function: { name: "list_files", description: "List files on your computer.", parameters: { type: "object", properties: {} } } },
  {
    type: "function",
    function: {
      name: "web_search",
      description: "Search the public web for live listings, comps, partners, or trends. Returns real results, not fabricated contacts.",
      parameters: {
        type: "object",
        properties: { query: { type: "string", description: "What to search for." } },
        required: ["query"],
      },
    },
  },
  { type: "function", function: { name: "screenshot", description: "Capture the live business computer screen when provisioned, else summarize local sandbox state.", parameters: { type: "object", properties: {} } } },
  { type: "function", function: { name: "list_leads", description: "Read homeowner leads captured on the business site.", parameters: { type: "object", properties: {} } } },
  {
    type: "function",
    function: {
      name: "update_lead_pipeline",
      description: "Update a lead stage and/or deal value (cents). Match by lead_id or lead_name. Set deal_value_cents before stage won.",
      parameters: {
        type: "object",
        properties: {
          lead_id: { type: "string" },
          lead_name: { type: "string" },
          stage: { type: "string", enum: ["new", "qualified", "open", "won", "lost"] },
          deal_value_cents: { type: "number" },
          currency: { type: "string" },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delegate",
      description:
        'Hand a task to scout or matcher. Set role to exactly "scout" or "matcher". You cannot send or use their computer yourself.',
      parameters: {
        type: "object",
        properties: {
          role: { type: "string", description: 'Specialist role key: "scout" or "matcher".' },
          task: { type: "string" },
        },
        required: ["role", "task"],
      },
    },
  },
  { type: "function", function: { name: "send_outreach", description: "Send a partnership email from the owner's connected Gmail after approval.", parameters: { type: "object", properties: { to: { type: "string" }, channel: { type: "string" }, subject: { type: "string" }, body: { type: "string" } }, required: ["to", "subject", "body"] } } },
  { type: "function", function: { name: "send_match", description: "Introduce a homeowner lead to a tradie from the owner's Gmail after approval.", parameters: { type: "object", properties: { to: { type: "string" }, leadName: { type: "string" }, tradieName: { type: "string" }, body: { type: "string" } }, required: ["to", "leadName", "body"] } } },
  {
    type: "function",
    function: {
      name: "spend",
      description:
        "Spend money. Requires owner approval. The demo never charges a card. For local flips, include itemLabel, askUsd, resaleUsd, pickupUsd, and distanceKm when recommending a buy.",
      parameters: {
        type: "object",
        properties: {
          amountUsd: { type: "number" },
          purpose: { type: "string" },
          itemLabel: { type: "string" },
          askUsd: { type: "number" },
          resaleUsd: { type: "number" },
          pickupUsd: { type: "number" },
          distanceKm: { type: "number" },
        },
        required: ["amountUsd", "purpose"],
      },
    },
  },
];

export function toolSchemas() {
  return [...SCHEMAS, ...platformToolSchemas()];
}

export function toolSchemasFor(tools: string[], teamAgents?: Agent[]) {
  const allow = new Set(tools);
  const schemas = toolSchemas().filter((schema) => allow.has(schema.function.name));
  if (!allow.has("delegate") || !teamAgents?.length) return schemas;
  const description = delegateToolDescription(teamAgents);
  const roleHint = teamAgents
    .filter((agent) => agent.role === "scout" || agent.role === "matcher")
    .map((agent) => `"${agent.role}"`)
    .join(" or ");
  return schemas.map((schema) => {
    if (schema.function.name !== "delegate") return schema;
    return {
      ...schema,
      function: {
        ...schema.function,
        description,
        parameters: {
          ...schema.function.parameters,
          properties: {
            ...(schema.function.parameters as { properties?: Record<string, unknown> }).properties,
            role: {
              type: "string",
              description: `Specialist role key: ${roleHint}.`,
            },
          },
        },
      },
    };
  });
}

async function charge(agentId: string) {
  const agent = await getAgent(agentId);
  if (agent && agent.computerSeconds + SECONDS_PER_COMPUTER_CALL > COMPUTER_LIMIT_SECONDS) {
    throw new Error("Computer hour limit reached for this demo (2 hours).");
  }
  await addUsage(agentId, 0, SECONDS_PER_COMPUTER_CALL);
}

async function recordOutbox(agentId: string, file: string, payload: Record<string, unknown>) {
  const rel = `outbox/${file}`;
  const root = ensureWorkspace(agentId);
  const abs = path.join(root, "outbox", file);
  const prior = fs.existsSync(abs) ? (JSON.parse(fs.readFileSync(abs, "utf8")) as unknown[]) : [];
  prior.push({ mocked: true, network: false, ...payload, at: new Date().toISOString() });
  await writeSandboxFile(agentId, rel, JSON.stringify(prior, null, 2));
}

async function captureScreenshot(ctx: ToolContext): Promise<ToolOutcome> {
  const computerId = ctx.business.orgoComputerId;
  if (computerId && orgoConfigured()) {
    try {
      const info = await orgo.getComputer(computerId);
      const status = (info.status ?? "").toLowerCase();
      if (status !== "running") {
        try {
          await orgo.resume(computerId);
        } catch {
          await orgo.start(computerId);
        }
      }
      const shot = await orgo.screenshot(computerId);
      const meta = {
        capturedAt: new Date().toISOString(),
        computerId,
        hasImage: Boolean(shot.image),
        imageChars: shot.image?.length ?? 0,
        url: shot.url ?? null,
      };
      await upsertBusinessArtifact(
        ctx.business.id,
        "screenshots/latest.json",
        JSON.stringify(meta),
        { kind: "screenshot", agentId: ctx.agent.id },
      );
      const output = [
        "Captured the live business computer screen.",
        meta.url ? `preview_url: ${meta.url}` : "",
        meta.hasImage ? `image_payload_chars: ${meta.imageChars}` : "",
        "Artifact path: screenshots/latest.json",
      ]
        .filter(Boolean)
        .join("\n");
      await writeSandboxFile(ctx.agent.id, "notes/screen.txt", output);
      return { output, summary: "Captured live screen", status: "done", computer: true };
    } catch (error) {
      const detail = error instanceof OrgoError ? error.message : error instanceof Error ? error.message : "Orgo screenshot failed";
      const files = (await listSandboxFiles(ctx.agent.id)).map((file) => file.path).join(", ") || "none yet";
      const terminal = readTerminal(ctx.agent.id) || "(terminal is clear)";
      const output = `Orgo screenshot unavailable (${detail}). Local sandbox snapshot instead. Files: ${files}.\nTerminal:\n${terminal}`;
      await writeSandboxFile(ctx.agent.id, "notes/screen.txt", output);
      return { output, summary: "Local screen snapshot", status: "done", computer: true };
    }
  }

  const files = (await listSandboxFiles(ctx.agent.id)).map((file) => file.path).join(", ") || "none yet";
  const terminal = readTerminal(ctx.agent.id) || "(terminal is clear)";
  const output = `No live business computer is connected. Local sandbox files: ${files}.\nTerminal:\n${terminal}`;
  await writeSandboxFile(ctx.agent.id, "notes/screen.txt", output);
  return { output, summary: "Local screen snapshot", status: "done", computer: true };
}

export async function runTool(name: string, args: Record<string, unknown>, ctx: ToolContext): Promise<ToolOutcome> {
  if (!ctx.agent.tools.includes(name)) {
    return {
      output: `${name} is not on this agent's tool list.`,
      summary: "Tool blocked",
      status: "error",
      computer: false,
    };
  }
  try {
    switch (name) {
      case "shell": {
        await charge(ctx.agent.id);
        const result = await execInSandbox(ctx.agent.id, String(args.command ?? ""), ctx.city);
        return {
          output: result.output,
          summary: result.exitCode === 0 ? "Command finished" : `Exit ${result.exitCode}`,
          status: result.exitCode === 0 ? "done" : "error",
          computer: true,
        };
      }
      case "write_file": {
        await charge(ctx.agent.id);
        await writeSandboxFile(ctx.agent.id, String(args.path ?? "notes/note.md"), String(args.content ?? ""));
        return { output: `Saved ${String(args.path)}`, summary: `Saved ${String(args.path)}`, status: "done", computer: true };
      }
      case "read_file": {
        await charge(ctx.agent.id);
        const text = await readSandboxFile(ctx.agent.id, String(args.path ?? ""));
        return { output: text.slice(0, 8000), summary: `Read ${String(args.path)}`, status: "done", computer: true };
      }
      case "list_files": {
        await charge(ctx.agent.id);
        const files = (await listSandboxFiles(ctx.agent.id)).map((file) => file.path).join("\n") || "(empty)";
        return { output: files, summary: "Listed files", status: "done", computer: true };
      }
      case "web_search": {
        const query = String(args.query ?? "").trim();
        const result = await runWebSearch(query);
        if (!result.ok) {
          return { output: result.error, summary: "Web search failed", status: "error", computer: false };
        }
        return {
          output: result.output,
          summary: `Web search (${result.provider})`,
          status: "done",
          computer: false,
        };
      }
      case "screenshot": {
        await charge(ctx.agent.id);
        return captureScreenshot(ctx);
      }
      case "list_leads": {
        const leads = await listLeads(ctx.business.id);
        const output = leads.length
          ? leads
              .map(
                (lead) =>
                  `${lead.id} | ${lead.name} | ${lead.stage} | ${lead.dealValueCents ?? "—"} ${lead.currency} | ${lead.service} | ${lead.phone}`,
              )
              .join("\n")
          : "No leads yet.";
        return { output, summary: `${leads.length} leads`, status: "done", computer: false };
      }
      case "update_lead_pipeline": {
        const stageRaw = args.stage;
        const stage =
          stageRaw == null || stageRaw === ""
            ? undefined
            : (String(stageRaw) as LeadStage);
        const dealValueCents =
          args.deal_value_cents === undefined || args.deal_value_cents === null
            ? undefined
            : Number(args.deal_value_cents);
        const result = await updateLeadPipeline({
          businessId: ctx.business.id,
          leadId: args.lead_id != null ? String(args.lead_id) : undefined,
          leadName: args.lead_name != null ? String(args.lead_name) : undefined,
          stage,
          dealValueCents,
          currency: args.currency != null ? String(args.currency) : undefined,
          agentId: ctx.agent.id,
        });
        if (!result.ok) {
          return { output: result.error, summary: "Pipeline update failed", status: "error", computer: false };
        }
        const { lead, ledgerRecorded, ledgerSkippedReason } = result;
        let ledgerNote = "";
        if (lead.stage === "won") {
          ledgerNote = ledgerRecorded
            ? " Revenue booked in ledger."
            : ledgerSkippedReason === "no_deal_value"
              ? " No ledger line (deal_value_cents missing or zero)."
              : ledgerSkippedReason === "already_recorded"
                ? " Ledger already had this win."
                : "";
        }
        const output = `Updated ${lead.name}: stage=${lead.stage}, deal_value_cents=${lead.dealValueCents ?? "null"} ${lead.currency}.${ledgerNote}`;
        await recordAudit({
          businessId: ctx.business.id,
          userId: ctx.agent.userId,
          agentId: ctx.agent.id,
          actor: ctx.agent.role,
          kind: "lead.pipeline_updated",
          tool: "update_lead_pipeline",
          decision: "allow",
          summary: output.slice(0, 500),
          refId: lead.id,
        });
        return {
          output,
          summary: `Pipeline: ${lead.name} → ${lead.stage}`,
          status: "done",
          computer: false,
        };
      }
      case "delegate": {
        const task = String(args.task ?? "").trim();
        if (!task) return { output: "Delegation needs a task.", summary: "Empty task", status: "error", computer: false };
        const team = await listAgents(ctx.business.id);
        const resolved = resolveDelegateRole(team, String(args.role ?? ""));
        if (!resolved.ok) {
          return { output: resolved.error, summary: "Bad role", status: "error", computer: false };
        }
        const target = team.find((agent) => agent.role === resolved.role);
        return {
          output: `Handoff ready for ${target?.name ?? resolved.role} (${resolved.role}).`,
          summary: `Delegated to ${target?.name ?? resolved.role}`,
          status: "done",
          computer: false,
          handoff: { role: resolved.role, task },
        };
      }
      case "send_outreach":
      case "send_match":
      case "spend": {
        await charge(ctx.agent.id);
        if (name === "spend") {
          await recordOutbox(ctx.agent.id, "spend.json", args);
          return {
            output: "Recorded a mock charge. No card was billed.",
            summary: "Recorded locally",
            status: "done",
            computer: true,
          };
        }
        const gate = await checkGmailConnection(ctx.business);
        if (!gate.ok) {
          return {
            output: gate.payload.ownerMessage,
            summary: "Connection required",
            status: "connection_required",
            computer: false,
            connection: gate.payload,
          };
        }
        const connectedAccountId = await gmailConnectedAccountId(ctx.business.id);
        const delivery = await deliverComposioSend({
          businessId: ctx.business.id,
          role: ctx.agent.role,
          connectedAccountId,
          args,
        });
        const file = name === "send_outreach" ? "outreach.json" : "matches.json";
        if (delivery.delivered) {
          await recordOutbox(ctx.agent.id, file, { ...args, network: true, mocked: false, composioLogId: delivery.logId });
          return {
            output: `Sent from your connected Gmail (id: ${delivery.logId}).`,
            summary: "Sent",
            status: "done",
            computer: false,
            composioLogId: delivery.logId,
          };
        }
        if (delivery.reason === "not_connected") {
          const retry = await checkGmailConnection(ctx.business);
          if (!retry.ok) {
            return {
              output: retry.payload.ownerMessage,
              summary: "Connection required",
              status: "connection_required",
              computer: false,
              connection: retry.payload,
            };
          }
        }
        await recordOutbox(ctx.agent.id, file, { ...args, network: false, mocked: true, composio: delivery.reason });
        if (delivery.reason === "provider_error" || delivery.reason === "sdk_not_loaded") {
          return {
            output: `Send failed (${delivery.reason}). No message was sent.`,
            summary: "Send failed",
            status: "error",
            computer: true,
          };
        }
        return {
          output: delivery.detail ?? "Gmail send is not available on this deployment.",
          summary: "Send blocked",
          status: "error",
          computer: false,
        };
      }
      default: {
        if (!isPlatformTool(name)) {
          return { output: `Unknown tool ${name}`, summary: "Unknown tool", status: "error", computer: false };
        }
        const gate = checkPlatformConnection(ctx.business, name);
        if (!gate.ok) {
          return {
            output: gate.payload.ownerMessage,
            summary: "Connection required",
            status: "connection_required",
            computer: false,
            connection: gate.payload,
          };
        }
        const platformDef = platformToolDef(name);
        if (!platformDef) {
          return { output: `Unknown platform tool ${name}`, summary: "Unknown tool", status: "error", computer: false };
        }
        if (platformDef.kind === "research") {
          const result = await runWebResearch({
            url: String(args.url ?? ""),
            query: args.query != null ? String(args.query) : undefined,
          });
          if (!result.ok) {
            return { output: result.error, summary: "Research failed", status: "error", computer: false };
          }
          return {
            output: result.output,
            summary: result.allowlisted ? "Page read (allowlisted)" : "Page read (approved)",
            status: "done",
            computer: false,
          };
        }
        if (!platformDef.prospectFeature) {
          return { output: `Unknown platform tool ${name}`, summary: "Unknown tool", status: "error", computer: false };
        }
        const result = await runProspectCall({
          businessId: ctx.business.id,
          userId: ctx.agent.userId,
          feature: platformDef.prospectFeature,
          body: { ...args },
          idempotencyKey: newId("treg"),
        });
        if (!result.ok) {
          const err = result.error ?? `HTTP ${result.status}`;
          return {
            output: `Prospecting call failed: ${err}`,
            summary: "Prospecting failed",
            status: "error",
            computer: false,
          };
        }
        const micro = result.costMicro ?? 0;
        const text =
          typeof result.output === "string"
            ? result.output
            : JSON.stringify(result.output, null, 2).slice(0, 8000);
        return {
          output: text,
          summary: `Prospecting ok (${micro} micro)`,
          status: "done",
          computer: false,
        };
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tool failed";
    return { output: message, summary: message, status: "error", computer: false };
  }
}
