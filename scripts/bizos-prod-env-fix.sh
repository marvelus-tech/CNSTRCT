#!/usr/bin/env bash
# Push CNSTRCT integration keys to Vercel bizos Production, redeploy, and verify.
#
# Hard gate (after TREG_TOKEN + TREG_ORG_ID are pushed):
#   - TREG_ORG_ID must be all digits (numeric org_id from GET https://treg.to/orgs — never the slug).
#   - `node scripts/treg-budget-probe.mjs --minimal test_probe_biz` must exit 0 (HTTP 200).
#   On failure the script exits non-zero before production redeploy.
#
# No secrets echoed. Requires network + `npx vercel login` (once per machine).
# Logs: set BIZOS_DEPLOY_LOG_DIR (default: repo .tmp/bizos-deploy).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="${BIZOS_DEPLOY_LOG_DIR:-$REPO_ROOT/.tmp/bizos-deploy}"
WORKDIR="${BIZOS_VERCEL_WORKDIR:-/tmp/bizos-vercel}"
INTEGRATION_URL="https://cnstrct-mu.vercel.app/api/deployment/integrations"

mkdir -p "$LOG_DIR"

read_env() {
  local file="$1"
  [[ -f "$file" ]] || return 0
  eval "$(
    python3 - "$file" <<'PY'
import re, shlex, sys

path = sys.argv[1]
out = []
for line in open(path, encoding="utf-8", errors="replace"):
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    if "=" not in line:
        continue
    key, _, val = line.partition("=")
    if not re.match(r"^[A-Z][A-Z0-9_]+$", key):
        continue
    val = val.strip().strip('"').strip("'")
    out.append(f"export {key}={shlex.quote(val)}")
print("\n".join(out))
PY
  )"
}

if [[ -f "$REPO_ROOT/.env.local" ]]; then
  read_env "$REPO_ROOT/.env.local"
fi
if [[ -f /tmp/bizos-prod-import.env ]]; then
  read_env /tmp/bizos-prod-import.env
fi

# LLM: prefer dedicated xAI key; else mirror OpenAI (typical ~50 chars, not 1500+ garbage)
if [[ -z "${XAI_API_KEY:-}" && -n "${OPENAI_API_KEY:-}" && ${#OPENAI_API_KEY} -lt 200 ]]; then
  XAI_API_KEY="$OPENAI_API_KEY"
fi
export XAI_MODEL="${XAI_MODEL:-grok-4.7}"

mkdir -p "$WORKDIR"
cd "$WORKDIR"
if [[ ! -f .vercel/project.json ]]; then
  npx vercel link --yes --project bizos --scope marvelus-projects-436fa53a
fi

if ! npx vercel whoami >/dev/null 2>&1; then
  echo "BLOCKED: run npx vercel login once (browser), then re-run this script."
  exit 2
fi

push_var() {
  local name="$1" val="$2"
  [[ -n "$val" ]] || { echo "SKIP $name (empty)"; return 0; }
  if [[ ${#val} -gt 500 ]]; then
    echo "FAIL $name value length ${#val} (likely corrupt); fix source .env first"
    return 1
  fi
  printf '%s' "$val" | npx vercel env add "$name" --environment production --force -y
  echo "OK $name (len ${#val})"
}

treg_digits_gate() {
  local org="${TREG_ORG_ID:-}"
  if [[ -z "$org" ]]; then
    echo "SKIP Treg probe gate (TREG_ORG_ID empty — keys not pushed)"
    return 0
  fi
  if ! [[ "$org" =~ ^[0-9]+$ ]]; then
    echo "FAIL TREG_ORG_ID must be all digits (field org_id from GET https://treg.to/orgs), not org slug (len ${#org})"
    exit 1
  fi
}

run_treg_budget_probe() {
  local org="${TREG_ORG_ID:-}"
  local tok="${TREG_TOKEN:-}"
  [[ -n "$org" && -n "$tok" ]] || return 0

  treg_digits_gate

  echo "==> Treg budget probe gate (pull Production env + minimal PUT)"
  cd "$REPO_ROOT"
  rm -f .env.local
  npx vercel env pull .env.local --environment production --yes

  set +e
  node scripts/treg-budget-probe.mjs --minimal test_probe_biz | tee "$LOG_DIR/treg-budget-probe.json"
  local probe_rc=${PIPESTATUS[0]}
  set -e

  if [[ "$probe_rc" -ne 0 ]]; then
    echo "FAIL Treg budget probe (exit $probe_rc); fix TREG_* before redeploying Production"
    exit 1
  fi
  echo "OK Treg budget probe"
  cd "$WORKDIR"
}

push_var OPENAI_API_KEY "${OPENAI_API_KEY:-}"
push_var XAI_API_KEY "${XAI_API_KEY:-}"
push_var XAI_MODEL "${XAI_MODEL:-}"
push_var TREG_TOKEN "${TREG_TOKEN:-}"
push_var TREG_ORG_ID "${TREG_ORG_ID:-}"
push_var COMPOSIO_API_KEY "${COMPOSIO_API_KEY:-}"

run_treg_budget_probe

echo "==> production env names (no values)"
npx vercel env ls production | tee "$LOG_DIR/vercel-env-ls.txt"

echo "==> redeploy production (rebuild last Ready prod deployment)"
LAST_READY="$(
  npx vercel ls bizos --environment production --meta state=READY 2>/dev/null \
    | awk '/● Ready/{print $3; exit}'
)"
if [[ -z "$LAST_READY" ]]; then
  LAST_READY="https://bizos-eyaj4lyjv-marvelus-projects-436fa53a.vercel.app"
fi
npx vercel redeploy "$LAST_READY" --environment production 2>&1 | tee "$LOG_DIR/vercel-deploy-log.txt"

echo "==> poll integrations"
PASS=0
for i in $(seq 1 40); do
  curl -sS "$INTEGRATION_URL" -o "$LOG_DIR/integrations-final.json"
  if python3 - "$LOG_DIR/integrations-final.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
m = {x["id"]: x["configured"] for x in d["integrations"]}
print("poll", m)
need = ["treg", "composio", "llm"]
sys.exit(0 if all(m.get(k) for k in need) else 1)
PY
  then
    PASS=1
    break
  fi
  sleep 15
done

if [[ "$PASS" -eq 1 ]]; then
  echo "DONE integrations green"
  exit 0
fi
echo "FAIL integrations still pending after poll"
exit 1