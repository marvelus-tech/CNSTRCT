/**
 * Local Treg budget PUT probe — load env from .env.local (vercel env pull) then run:
 *   node scripts/treg-budget-probe.mjs [customerTag]
 *   node scripts/treg-budget-probe.mjs --minimal test_probe_biz
 *   node scripts/treg-budget-probe.mjs --full test_probe_biz
 * Prints HTTP status and JSON field *shapes* only (no secrets).
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadDotEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq);
    let value = trimmed.slice(eq + 1);
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function detailSummary(parsed) {
  const d = parsed.detail;
  if (typeof d === "string") return { detailKind: "string", detailLength: d.length };
  if (Array.isArray(d)) {
    return {
      detailKind: "array",
      detailCount: d.length,
      firstMsgLength: typeof d[0]?.msg === "string" ? d[0].msg.length : 0,
    };
  }
  if (d && typeof d === "object") {
    return {
      detailKind: "object",
      detailError: typeof d.error === "string" ? d.error : null,
      detailMessageLength: typeof d.message === "string" ? d.message.length : 0,
    };
  }
  return { detailKind: "none" };
}

loadDotEnvLocal();

const argv = process.argv.slice(2);
const mode = argv[0] === "--minimal" || argv[0] === "--full" ? argv.shift() : "full";
const customerTag = argv[0]?.trim() || "test_probe_biz";

const token = process.env.TREG_TOKEN?.trim();
const orgId = process.env.TREG_ORG_ID?.trim();

if (!token || !orgId) {
  console.log(
    JSON.stringify({
      ok: false,
      reason: "TREG_TOKEN or TREG_ORG_ID missing after trim (run vercel env pull production)",
      tokenLength: token?.length ?? 0,
      orgIdLength: orgId?.length ?? 0,
    }),
  );
  process.exit(1);
}

const url = `https://treg.to/orgs/${encodeURIComponent(orgId)}/budgets/customer/${encodeURIComponent(customerTag)}`;
const body =
  mode === "minimal"
    ? { daily_cap_micro: 5_000_000 }
    : {
        daily_cap_micro: 5_000_000,
        calls_per_day: 200,
        note: "BizOS probe (safe to delete)",
      };

const response = await fetch(url, {
  method: "PUT",
  headers: {
    "X-Treg-Token": token,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

let parsed = {};
const text = await response.text();
if (text) {
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { nonJson: true, textLength: text.length };
  }
}

const report = {
  ok: response.ok,
  status: response.status,
  mode,
  statusTextLength: (response.statusText ?? "").length,
  orgIdLength: orgId.length,
  tokenLength: token.length,
  customerTag,
  customerTagLength: customerTag.length,
  bodyKeys: Object.keys(body),
  bodyFields: {
    hasError: typeof parsed.error === "string",
    errorLength: typeof parsed.error === "string" ? parsed.error.length : 0,
    hasMessage: typeof parsed.message === "string",
    messageLength: typeof parsed.message === "string" ? parsed.message.length : 0,
    code: typeof parsed.code === "string" ? parsed.code : null,
    ...detailSummary(parsed),
  },
};

console.log(JSON.stringify(report, null, 2));
process.exit(response.ok ? 0 : 2);