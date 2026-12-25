import type { ModelInput, ModelResult } from "./contracts";
import type { StoredMessage } from "../types";
import { marketFromProfile } from "../market";
import { partnersForTemplate } from "./directory";
import { TOKENS_PER_MOCK_TURN } from "./limits";
import { systemPrompt } from "./prompts";

/**
 * Model provider. grokbot-clone called only the xAI Responses API.
 * CNSTRCT calls that same vendor when XAI_API_KEY is set (OpenAI-compatible
 * chat completions), or OPENAI_API_KEY otherwise. With neither key, a scripted
 * model drives the same tool loop so the demo still finishes.
 */

function toolResult(input: ModelInput, tool: string) {
  return input.turnRows.filter((row) => row.kind === "tool-result" && row.body.tool === tool);
}

function stopped(input: ModelInput, tool: string) {
  return toolResult(input, tool).at(-1)?.body.status === "denied";
}

function scoutPlan(input: ModelInput): ModelResult {
  if (stopped(input, "shell") || stopped(input, "write_file") || stopped(input, "screenshot")) {
    return { text: "I will not run that command.", calls: [], tokens: TOKENS_PER_MOCK_TURN };
  }
  const city = input.business.city;
  const detailing = input.business.templateId === "mobile-detailing";
  const partners = partnersForTemplate(input.business.templateId);
  const market = marketFromProfile(input.profile);
  const searchKind = detailing ? "detailers" : market.tradePlural;
  const notesPath = detailing ? "notes/detailers.md" : "notes/tradies.md";
  const search = toolResult(input, "shell").find((row) => row.body.status === "done");
  const wrote = toolResult(input, "write_file").find((row) => row.body.status === "done");
  const looked = toolResult(input, "screenshot").find((row) => row.body.status === "done");
  const sent = toolResult(input, "send_outreach");
  const last = sent.at(-1);
  if (!search) {
    return {
      text: "",
      calls: [{ name: "shell", arguments: { command: `cnstrct-search ${searchKind} --city "${city}"` } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!wrote) {
    const heading = detailing ? `Mobile detailers near ${city}` : `${market.tradePlural[0]!.toUpperCase()}${market.tradePlural.slice(1)} near ${city}`;
    const notes = [
      `# ${heading}`,
      "",
      input.profile.interests ? `Owner is into ${input.profile.interests}.` : "",
      "",
      ...partners.map((partner) => `- ${partner.name} (${partner.trade}) ${partner.contact}`),
      "",
      "Next step is a partnership note. It does not send until the owner approves.",
    ]
      .filter(Boolean)
      .join("\n");
    return {
      text: "",
      calls: [{ name: "write_file", arguments: { path: notesPath, content: notes } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!looked) {
    return { text: "", calls: [{ name: "screenshot", arguments: {} }], tokens: TOKENS_PER_MOCK_TURN };
  }
  if (last?.body.status === "denied") {
    return {
      text: "Understood. I will not send that note. The draft is still in the chat if you want a different angle.",
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!last) {
    const partner = partners[0]!;
    const opener = detailing
      ? `Driveway customers in ${city} book through ${input.business.name}. I would like to send you those ${partner.trade} jobs.`
      : `Homeowners ask me for ${partner.trade} work in ${city}, and I would like to send you those jobs.`;
    const body = [
      `Hi ${partner.name.split(" ")[0]},`,
      "",
      `I run ${input.business.name} in ${city}. ${opener}`,
      "You keep your rate. I keep a small margin when the job is booked. No fee until then.",
      "",
      "Want me to send a first job your way?",
      "",
      input.agent.name,
    ].join("\n");
    return {
      text: "I drafted a partnership note. Nothing goes out until you approve it.",
      calls: [
        {
          name: "send_outreach",
          arguments: {
            to: partner.contact,
            channel: "email",
            subject: `${input.business.name}: local ${partner.trade} jobs in ${city}`,
            body,
          },
        },
      ],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (last.body.status !== "done") {
    return {
      text: "The send did not go out. Nothing was sent.",
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  return {
    text: "Recorded on this computer only. No email was sent.",
    calls: [],
    tokens: TOKENS_PER_MOCK_TURN,
  };
}

function matcherPlan(input: ModelInput): ModelResult {
  if (stopped(input, "shell") || stopped(input, "write_file") || stopped(input, "screenshot")) {
    return { text: "I will not run that command.", calls: [], tokens: TOKENS_PER_MOCK_TURN };
  }
  const listed = toolResult(input, "list_leads").find((row) => row.body.status === "done");
  const wrote = toolResult(input, "write_file").find((row) => row.body.status === "done");
  const looked = toolResult(input, "screenshot").find((row) => row.body.status === "done");
  const sent = toolResult(input, "send_match");
  const last = sent.at(-1);
  const lead = input.leads[0];
  if (!listed) return { text: "", calls: [{ name: "list_leads", arguments: {} }], tokens: TOKENS_PER_MOCK_TURN };
  if (!lead) {
    const empty =
      input.business.templateId === "mobile-detailing"
        ? "No driveway bookings yet. The public form on your site will drop them here."
        : "No homeowner leads yet. The public form on your site will drop them here.";
    return {
      text: empty,
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!wrote) {
    const content = `# Lead\n\n${lead.name} needs ${lead.service} at ${lead.address}. Source: ${lead.source}. This is queued for a match, not sent.`;
    return {
      text: "",
      calls: [{ name: "write_file", arguments: { path: "notes/lead.md", content } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!looked) return { text: "", calls: [{ name: "screenshot", arguments: {} }], tokens: TOKENS_PER_MOCK_TURN };
  if (last?.body.status === "denied") {
    return {
      text: "I will not introduce them. The lead stays in your queue until you say otherwise.",
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (!last) {
    const detailing = input.business.templateId === "mobile-detailing";
    const partner = partnersForTemplate(input.business.templateId)[0]!;
    const need = detailing
      ? `${lead.name} in ${input.business.city} booked ${lead.service} at ${lead.address}. Phone ${lead.phone}.`
      : `${lead.name} in ${input.business.city} needs ${lead.service} at ${lead.address}. Phone ${lead.phone}.`;
    return {
      text: `I drafted an introduction for ${lead.name}. It is an example lead, and it will not send until you approve.`,
      calls: [
        {
          name: "send_match",
          arguments: {
            to: partner.contact,
            leadName: lead.name,
            tradieName: partner.name,
            body: `${need} This is a BizOS demo lead. Do not contact them outside this demo.`,
          },
        },
      ],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (last?.body.status !== "done") {
    return { text: "The introduction was not sent.", calls: [], tokens: TOKENS_PER_MOCK_TURN };
  }
  return {
    text: "The introduction is logged on this computer only. Nobody was contacted.",
    calls: [],
    tokens: TOKENS_PER_MOCK_TURN,
  };
}

function orchestratorPlan(input: ModelInput): ModelResult {
  if (input.trigger.type === "proactive_synthesis") {
    const report = input.trigger.specialistReport;
    return {
      text: `Quick update from your team:\n\n${report}\n\nReply when you want me to queue the next approval or delegate more work.`,
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  const text =
    input.trigger.type === "user"
      ? input.trigger.text
      : input.trigger.type === "routine"
        ? input.trigger.prompt
        : input.trigger.type === "task"
          ? input.trigger.instruction
          : "";
  if (toolResult(input, "delegate").length) {
    return {
      text: "I handed that to the specialist. Their computer and any send stay on your approval card.",
      calls: [],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  const leadWork = /lead|match|homeowner|booking|driveway/i.test(text) && !/tradie|detailer|outreach|partner/i.test(text);
  if (leadWork) {
    return {
      text: "I will ask the matcher to draft the introduction. You approve the command and the send.",
      calls: [{ name: "delegate", arguments: { role: "matcher", task: text || "Read the newest lead and draft an introduction. Do not send it." } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  if (/tradie|detailer|outreach|sweep|partner|find|brief/i.test(text) || input.trigger.type === "routine") {
    return {
      text: "I will ask the scout to draft the partnership note. You approve every command and the send.",
      calls: [{ name: "delegate", arguments: { role: "scout", task: text || "Search local partners, save notes, and draft one partnership email. Do not send it." } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  return {
    text: `I am ${input.agent.name}, chief of staff for ${input.business.name}. Ask me to find partners or check leads. I do not send mail or use a computer.`,
    calls: [],
    tokens: TOKENS_PER_MOCK_TURN,
  };
}

export function mockModel(input: ModelInput): ModelResult {
  if (input.agent.role === "orchestrator") return orchestratorPlan(input);
  const market = marketFromProfile(input.profile);
  const text = input.trigger.type === "user" ? input.trigger.text : input.trigger.type === "task" ? input.trigger.instruction : "";
  const routine = input.trigger.type === "routine" || input.trigger.type === "resume" || input.trigger.type === "task";
  const detailing = input.business.templateId === "mobile-detailing";
  const wantsScout =
    input.agent.role === "scout" &&
    (routine || /tradie|detailer|outreach|sweep|partner|find/i.test(text));
  const wantsMatch =
    input.agent.role === "matcher" && (routine || /lead|match|homeowner|booking|driveway/i.test(text));
  if (wantsScout) return scoutPlan(input);
  if (wantsMatch) return matcherPlan(input);
  if (/spend|buy ads|boost/i.test(text)) {
    const already = toolResult(input, "spend").at(-1);
    if (already?.body.status === "denied") {
      return { text: "I will not spend that. No card was charged.", calls: [], tokens: TOKENS_PER_MOCK_TURN };
    }
    if (already?.body.status === "done") {
      return { text: "The charge is recorded as a mock. Nothing was billed.", calls: [], tokens: TOKENS_PER_MOCK_TURN };
    }
    return {
      text: "That would spend money. I will not do it unless you approve.",
      calls: [{ name: "spend", arguments: { amountUsd: 25, purpose: "Local listing test" } }],
      tokens: TOKENS_PER_MOCK_TURN,
    };
  }
  const roleHint = detailing
    ? "I can look for mobile detailers or draft a partnership note"
    : `I can look for ${market.tradePlural} or draft a note`;
  return {
    text: `I am ${input.agent.name} on ${input.business.name}. ${roleHint}, and I will ask before anything is sent or paid.`,
    calls: [],
    tokens: TOKENS_PER_MOCK_TURN,
  };
}

function liveConfigured() {
  if (process.env.XAI_API_KEY) return { key: process.env.XAI_API_KEY, base: "https://api.x.ai/v1", model: process.env.XAI_MODEL || "grok-4.7", vendor: "xai" as const };
  if (process.env.OPENAI_API_KEY) {
    return {
      key: process.env.OPENAI_API_KEY,
      base: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      vendor: "openai" as const,
    };
  }
  return null;
}

export type ModelProviderSummary = {
  mode: "mock" | "xai" | "openai";
  vendor: "mock" | "xai" | "openai";
  modelId: string | null;
  live: boolean;
};

/** Server-side model status for workspace Connections (no client env reads). */
export function getModelProviderSummary(): ModelProviderSummary {
  const live = liveConfigured();
  if (!live) {
    return { mode: "mock", vendor: "mock", modelId: null, live: false };
  }
  return {
    mode: live.vendor,
    vendor: live.vendor,
    modelId: live.model,
    live: true,
  };
}

export function modelMode(): "mock" | "xai" | "openai" {
  return getModelProviderSummary().mode;
}

function toolResultContent(row: StoredMessage) {
  const status = String(row.body.status ?? "done");
  const output = String(row.body.output ?? "");
  return JSON.stringify({ status, output }).slice(0, 12_000);
}

/** OpenAI/xAI chat message array for a turn (exported for regression tests). */
export function buildLiveChatMessages(input: ModelInput): Record<string, unknown>[] {
  const messages: Record<string, unknown>[] = [
    { role: "system", content: systemPrompt(input.agent, input.business, input.profile, input.teamAgents) },
  ];
  const rows = input.turnRows;
  let index = 0;
  while (index < rows.length) {
    const row = rows[index]!;
    if (row.kind === "message" && row.body.role === "user") {
      messages.push({ role: "user", content: String(row.body.text ?? "") });
      index += 1;
      continue;
    }
    if (row.kind === "message" && row.body.role === "assistant" && row.body.text) {
      messages.push({ role: "assistant", content: String(row.body.text) });
      index += 1;
      continue;
    }
    if (row.kind === "notice" && row.body.text) {
      messages.push({ role: "user", content: `[Team update] ${String(row.body.text)}` });
      index += 1;
      continue;
    }
    if (row.kind === "event" && row.body.event === "task") {
      messages.push({
        role: "user",
        content: String(
          row.body.text ?? (input.trigger.type === "task" ? input.trigger.instruction : ""),
        ),
      });
      index += 1;
      continue;
    }
    if (row.kind === "event" && row.body.event === "routine-run" && input.trigger.type === "routine") {
      messages.push({
        role: "user",
        content: `[Routine "${input.trigger.name}" is running now. Do this:]\n${input.trigger.prompt}`,
      });
      index += 1;
      continue;
    }
    if (row.kind === "tool-call") {
      const toolCalls: { id: string; type: "function"; function: { name: string; arguments: string } }[] = [];
      while (index < rows.length && rows[index]?.kind === "tool-call") {
        const callRow = rows[index]!;
        const args =
          callRow.body.args && typeof callRow.body.args === "object"
            ? JSON.stringify(callRow.body.args)
            : "{}";
        toolCalls.push({
          id: String(callRow.body.callId),
          type: "function",
          function: {
            name: String(callRow.body.name),
            arguments: args,
          },
        });
        index += 1;
      }
      messages.push({ role: "assistant", content: null, tool_calls: toolCalls });
      continue;
    }
    if (row.kind === "tool-result") {
      messages.push({
        role: "tool",
        tool_call_id: String(row.body.callId),
        content: toolResultContent(row),
      });
      index += 1;
      continue;
    }
    index += 1;
  }
  if (input.trigger.type === "task" && !rows.some((row) => row.kind === "event" && row.body.event === "task")) {
    messages.push({ role: "user", content: input.trigger.instruction });
  }
  if (input.trigger.type === "routine" && !rows.some((row) => row.kind === "event" && row.body.event === "routine-run")) {
    messages.push({
      role: "user",
      content: `[Routine "${input.trigger.name}" is running now. Do this:]\n${input.trigger.prompt}`,
    });
  }
  if (
    input.trigger.type === "proactive_synthesis" &&
    !rows.some((row) => row.kind === "event" && row.body.event === "proactive-synthesis")
  ) {
    messages.push({
      role: "user",
      content: `[A specialist just finished. Summarize crisply for the owner and call out the next approval. Do not delegate in this turn.]\n${input.trigger.specialistReport}`,
    });
  }
  return messages;
}

export function parseToolCalls(
  toolCalls: { id: string; function?: { name?: string; arguments?: string } }[] | undefined,
): { calls: ModelResult["calls"]; parseError: string | null } {
  const calls: ModelResult["calls"] = [];
  for (const call of toolCalls ?? []) {
    const name = call.function?.name || "unknown";
    const raw = call.function?.arguments ?? "{}";
    try {
      calls.push({ name, arguments: JSON.parse(raw) as Record<string, unknown> });
    } catch {
      return {
        calls: [],
        parseError: `The model returned invalid JSON for tool "${name}". Try again with valid arguments.`,
      };
    }
  }
  return { calls, parseError: null };
}

type LiveRoute = {
  vendor: "xai" | "openai";
  base: string;
  key: string;
  model: string;
};

const XAI_MODEL_FALLBACKS = ["grok-4.6", "grok-4.3"] as const;

/** xAI model ids to try after the configured primary (tests and diagnostics). */
export function xaiModelFallbackChain(primaryModel: string): string[] {
  const chain = [primaryModel];
  for (const model of XAI_MODEL_FALLBACKS) {
    if (model !== primaryModel) chain.push(model);
  }
  return chain;
}

export class ModelHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ModelHttpError";
  }
}

/** Normalize tool defs for OpenAI/xAI chat/completions function calling. */
export function normalizeToolSchemas(schemas: unknown[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const entry of schemas) {
    if (!entry || typeof entry !== "object") continue;
    const tool = entry as {
      type?: string;
      function?: { name?: string; description?: string; parameters?: Record<string, unknown> };
    };
    const fn = tool.function;
    const name = fn?.name?.trim();
    if (!name) continue;
    const description = (fn?.description ?? `Tool ${name}`).trim();
    const params = fn?.parameters;
    const parameters: Record<string, unknown> =
      params && typeof params === "object" && params.type === "object"
        ? { ...params }
        : { type: "object", properties: {} };
    if (parameters.type !== "object") parameters.type = "object";
    if (!parameters.properties || typeof parameters.properties !== "object") {
      parameters.properties = {};
    }
    if (!("additionalProperties" in parameters)) {
      parameters.additionalProperties = false;
    }
    out.push({
      type: "function",
      function: { name, description, parameters },
    });
  }
  return out;
}

/** Chat completions JSON body; omits `tools` when there are none (some providers 400 on `tools: []`). */
export function buildChatCompletionBody(
  model: string,
  messages: Record<string, unknown>[],
  schemas: unknown[],
): Record<string, unknown> {
  const body: Record<string, unknown> = { model, messages, temperature: 0.3 };
  const tools = normalizeToolSchemas(schemas);
  if (tools.length > 0) body.tools = tools;
  return body;
}

async function readModelErrorBody(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return response.statusText || "Unknown error";
    const json = JSON.parse(text) as { error?: { message?: string } | string; message?: string };
    const nested =
      typeof json.error === "object" && json.error?.message
        ? json.error.message
        : typeof json.error === "string"
          ? json.error
          : json.message;
    return String(nested ?? text).slice(0, 500);
  } catch {
    return response.statusText || "Unknown error";
  }
}

function liveRoutes(primary: NonNullable<ReturnType<typeof liveConfigured>>): LiveRoute[] {
  const routes: LiveRoute[] = [{ vendor: primary.vendor, base: primary.base, key: primary.key, model: primary.model }];
  if (primary.vendor === "xai") {
    for (const model of XAI_MODEL_FALLBACKS) {
      if (model !== primary.model) {
        routes.push({ vendor: "xai", base: primary.base, key: primary.key, model });
      }
    }
    if (process.env.OPENAI_API_KEY) {
      routes.push({
        vendor: "openai",
        base: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
        key: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      });
    }
  }
  return routes;
}

async function requestChatCompletion(
  route: LiveRoute,
  messages: Record<string, unknown>[],
  schemas: unknown[],
): Promise<ModelResult> {
  const response = await fetch(`${route.base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${route.key}`, "Content-Type": "application/json" },
    body: JSON.stringify(buildChatCompletionBody(route.model, messages, schemas)),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    const detail = await readModelErrorBody(response);
    console.error("[callModel] chat/completions failed", {
      status: response.status,
      vendor: route.vendor,
      model: route.model,
      detail,
    });
    throw new ModelHttpError(response.status, `Model request failed (${response.status}).`);
  }
  const json = (await response.json()) as {
    usage?: { total_tokens?: number };
    choices?: {
      message?: { content?: string; tool_calls?: { id: string; function?: { name?: string; arguments?: string } }[] };
    }[];
  };
  const message = json.choices?.[0]?.message;
  const parsed = parseToolCalls(message?.tool_calls);
  if (parsed.parseError) {
    return {
      text: parsed.parseError,
      calls: [],
      tokens: json.usage?.total_tokens || TOKENS_PER_MOCK_TURN,
    };
  }
  return {
    text: message?.content?.trim() || "",
    calls: parsed.calls,
    tokens: json.usage?.total_tokens || TOKENS_PER_MOCK_TURN,
  };
}

export async function callModel(input: ModelInput, schemas: unknown[]): Promise<ModelResult> {
  const live = liveConfigured();
  if (!live) return mockModel(input);
  const messages = buildLiveChatMessages(input);
  const routes = liveRoutes(live);
  let lastError: ModelHttpError | null = null;
  for (let index = 0; index < routes.length; index += 1) {
    const route = routes[index]!;
    const hasFallback = index < routes.length - 1;
    try {
      return await requestChatCompletion(route, messages, schemas);
    } catch (error) {
      if (
        error instanceof ModelHttpError &&
        hasFallback &&
        (error.status === 400 || error.status === 404)
      ) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }
  throw lastError ?? new ModelHttpError(500, "Model request failed.");
}
