/**
 * Server-only Treg HTTP client. Token never leaves this module in logs.
 * Call proxy uses X-Treg-Token, not Authorization (Authorization forwards to providers).
 */

import { tregCustomerTag } from "./adapters";
import { redactProvisioningError } from "./redact";

const BASE = "https://treg.to";

/** Per-business daily spend ceiling ($5). */
export const TREG_DAILY_CAP_MICRO = 5_000_000;

/** Advisory call count rail per customer tag. */
export const TREG_CALLS_PER_DAY = 200;

export const TREG_ROUTE_MAX_COST_MICRO: Record<string, number> = {
  "treg.companies.search": 300_000,
  "treg.companies.enrich": 250_000,
  "treg.people.search": 100_000,
  "treg.people.email.find": 150_000,
  "treg.people.email.verify": 34_000,
};

export type TregBudgetBody = {
  daily_cap_micro: number;
  calls_per_day?: number;
  note?: string;
};

/** Matches treg `budgets._validate_tag_pair` value charset (integrate.md). */
export const TREG_TAG_VALUE_RE = /^[A-Za-z0-9._:-]{1,128}$/;

export type TregCallResult = {
  ok: boolean;
  status: number;
  output: unknown;
  callId: string | null;
  costMicro: number | null;
  servedBy: string | null;
  error: string | null;
};

export class TregError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

function trimmedEnv(name: "TREG_TOKEN" | "TREG_ORG_ID") {
  const raw = process.env[name];
  if (!raw) return undefined;
  const value = raw.trim();
  return value.length > 0 ? value : undefined;
}

export function tregConfigured() {
  return Boolean(trimmedEnv("TREG_TOKEN") && trimmedEnv("TREG_ORG_ID"));
}

/** Treg API paths require a numeric org id from GET /orgs (not the org slug). */
export function validateTregOrgId(value: string): boolean {
  return /^\d+$/.test(value.trim());
}

export const TREG_ORG_ID_VALIDATION_MESSAGE =
  "Treg org id must be numeric (from Treg dashboard), not org slug.";

function token() {
  const value = trimmedEnv("TREG_TOKEN");
  if (!value) throw new TregError(401, "TREG_TOKEN is not set");
  return value;
}

function orgId() {
  const value = trimmedEnv("TREG_ORG_ID");
  if (!value) throw new TregError(401, "TREG_ORG_ID is not set");
  if (!validateTregOrgId(value)) {
    throw new TregError(422, redactProvisioningError(TREG_ORG_ID_VALIDATION_MESSAGE));
  }
  return value;
}

export function tregApiErrorDetail(json: Record<string, unknown>): string | undefined {
  const raw = json.detail;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (Array.isArray(raw)) {
    const parts = raw
      .map((entry) => {
        if (!entry || typeof entry !== "object") return "";
        const row = entry as Record<string, unknown>;
        const msg = typeof row.msg === "string" ? row.msg.trim() : "";
        const loc = Array.isArray(row.loc) ? row.loc.map(String).join(".") : "";
        return loc && msg ? `${loc}: ${msg}` : msg;
      })
      .filter(Boolean);
    if (parts.length > 0) return parts.join("; ");
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const row = raw as Record<string, unknown>;
    if (typeof row.error === "string" && row.error.trim()) return row.error.trim();
    if (typeof row.message === "string" && row.message.trim()) return row.message.trim();
  }
  if (typeof json.error === "string" && json.error.trim()) return json.error.trim();
  if (typeof json.message === "string" && json.message.trim()) return json.message.trim();
  return undefined;
}

function budgetPutFailureMessage(
  response: Response,
  json: Record<string, unknown>,
  code: string | undefined,
): string {
  const fromBody = tregApiErrorDetail(json) ?? response.statusText.trim();
  const detail =
    fromBody.length > 0
      ? fromBody
      : `HTTP ${response.status}${code ? ` code=${code}` : ""}`;
  return redactProvisioningError(`Treg PUT budget: ${detail}`);
}

export function assertTregCustomerTagValue(customerTag: string): string {
  const value = customerTag.trim();
  if (!value || value.includes("@") || !TREG_TAG_VALUE_RE.test(value)) {
    throw new TregError(
      422,
      redactProvisioningError(
        "Treg PUT budget: customer tag must be 1-128 chars of letters, digits, and . _ - :",
      ),
    );
  }
  return value;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { error: text.slice(0, 200) };
  }
}

export function tregMetaHeader(customerTag: string, feature: string) {
  return `customer=${customerTag},feature=${feature}`;
}

/** Documented treg integrate example — extra fields are optional on PUT. */
export function defaultBudgetBody(_tag?: string): TregBudgetBody {
  return { daily_cap_micro: TREG_DAILY_CAP_MICRO };
}

async function putCustomerBudgetRequest(customerTag: string, body: TregBudgetBody) {
  const path = `/orgs/${orgId()}/budgets/customer/${encodeURIComponent(customerTag)}`;
  const response = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: {
      "X-Treg-Token": token(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const json = await readJson(response);
  if (!response.ok) {
    const codeFromJson =
      typeof json.code === "string"
        ? json.code
        : json.detail && typeof json.detail === "object" && !Array.isArray(json.detail)
          ? typeof (json.detail as Record<string, unknown>).error === "string"
            ? String((json.detail as Record<string, unknown>).error)
            : undefined
          : undefined;
    throw new TregError(response.status, budgetPutFailureMessage(response, json, codeFromJson), codeFromJson);
  }
  return json;
}

/** Idempotent customer tag budget for one business. */
export async function putCustomerBudget(
  customerTag: string,
  body: TregBudgetBody = defaultBudgetBody(customerTag),
) {
  const tag = assertTregCustomerTagValue(customerTag);
  const hasExtra = body.calls_per_day != null || body.note != null;
  try {
    return await putCustomerBudgetRequest(tag, body);
  } catch (error) {
    if (
      error instanceof TregError
      && error.status === 422
      && hasExtra
      && Object.keys(body).length > 1
    ) {
      return await putCustomerBudgetRequest(tag, { daily_cap_micro: body.daily_cap_micro });
    }
    throw error;
  }
}

export function isRetryableTregError(error: TregError) {
  return error.status === 429 || error.status >= 500;
}

type CallInput = {
  businessId: string;
  endpointId: string;
  feature: string;
  body: Record<string, unknown>;
  idempotencyKey: string;
  routeMaxCostMicro?: number;
};

/** Routed catalog call with tenant meta and cost ceiling asserted by the server. */
export async function tregCall(input: CallInput): Promise<TregCallResult> {
  const customer = tregCustomerTag(input.businessId);
  const maxCost = input.routeMaxCostMicro ?? TREG_ROUTE_MAX_COST_MICRO[input.endpointId] ?? 1_000_000;
  const response = await fetch(`${BASE}/call/${input.endpointId}`, {
    method: "POST",
    headers: {
      "X-Treg-Token": token(),
      "Content-Type": "application/json",
      "X-Treg-Meta": tregMetaHeader(customer, input.feature),
      "X-Treg-Route-Max-Cost": String(maxCost),
      "Idempotency-Key": input.idempotencyKey,
      "Cache-Control": "no-cache",
    },
    body: JSON.stringify(input.body),
    signal: AbortSignal.timeout(60_000),
  });
  const callId = response.headers.get("X-Treg-Call-Id");
  const costHeader = response.headers.get("X-Treg-Cost-Micro");
  const servedBy = response.headers.get("X-Treg-Served-By");
  const costMicro = costHeader == null ? null : Number.parseInt(costHeader, 10);
  const json = await readJson(response);
  if (!response.ok) {
    const code = typeof json.code === "string" ? json.code : undefined;
    return {
      ok: false,
      status: response.status,
      output: json,
      callId,
      costMicro: Number.isFinite(costMicro) ? costMicro : null,
      servedBy,
      error: redactProvisioningError(
        typeof json.error === "string" ? json.error : typeof json.message === "string" ? json.message : code ?? response.statusText,
      ),
    };
  }
  const output = "output" in json ? json.output : json;
  return {
    ok: true,
    status: response.status,
    output,
    callId,
    costMicro: Number.isFinite(costMicro) ? costMicro : null,
    servedBy,
    error: null,
  };
}