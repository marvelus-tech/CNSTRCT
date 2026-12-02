#!/usr/bin/env bash
# Pre-key production smoke: public auth + deployment integration booleans only.
# Optional: CRON_SECRET in env runs one authorized cron GET (never log the secret).
set -euo pipefail

BASE_URL="${BASE_URL:-https://cnstrct-mu.vercel.app}"
BASE_URL="${BASE_URL%/}"

failures=0

json_get() {
  local file="$1"
  local expr="$2"
  if command -v jq >/dev/null 2>&1; then
    jq -r "$expr" "$file"
  else
    node -e "
      const d = require('fs').readFileSync(process.argv[1], 'utf8');
      const j = JSON.parse(d);
      const path = process.argv[2].replace(/^\\./, '').split('.');
      let v = j;
      for (const k of path) v = v?.[k];
      if (v === undefined || v === null) process.exit(2);
      console.log(typeof v === 'object' ? JSON.stringify(v) : v);
    " "$file" "$expr"
  fi
}

echo "==> auth status ($BASE_URL)"
auth_tmp="$(mktemp)"
trap 'rm -f "$auth_tmp" "$int_tmp" "${cron_tmp:-}"' EXIT
int_tmp="$(mktemp)"

http_code="$(curl -sS -o "$auth_tmp" -w "%{http_code}" "$BASE_URL/api/auth/status")"
if [[ "$http_code" != "200" ]]; then
  echo "FAIL: /api/auth/status HTTP $http_code"
  failures=$((failures + 1))
else
  auth_mode="$(json_get "$auth_tmp" '.authMode' || true)"
  if [[ "$auth_mode" != "supabase" ]]; then
    echo "FAIL: expected authMode=supabase, got: ${auth_mode:-<parse error>}"
    failures=$((failures + 1))
  else
    echo "OK: authMode=supabase"
  fi
  cat "$auth_tmp"
  echo
fi

echo "==> deployment integrations"
http_code="$(curl -sS -o "$int_tmp" -w "%{http_code}" "$BASE_URL/api/deployment/integrations")"
if [[ "$http_code" != "200" ]]; then
  echo "FAIL: /api/deployment/integrations HTTP $http_code"
  failures=$((failures + 1))
else
  deployment="$(json_get "$int_tmp" '.deployment' || echo "?")"
  pending="$(json_get "$int_tmp" '.pending' || echo "[]")"
  echo "deployment=$deployment pending=$pending"
  if command -v jq >/dev/null 2>&1; then
    jq -r '.integrations[] | "\(.id): configured=\(.configured)"' "$int_tmp"
  else
    cat "$int_tmp"
    echo
  fi
fi

if [[ -n "${CRON_SECRET:-}" ]]; then
  echo "==> cron provisioning (authorized)"
  cron_tmp="$(mktemp)"
  http_code="$(
    curl -sS -o "$cron_tmp" -w "%{http_code}" \
      -H "Authorization: Bearer $CRON_SECRET" \
      "$BASE_URL/api/cron/provisioning"
  )"
  if [[ "$http_code" != "200" ]]; then
    echo "FAIL: /api/cron/provisioning HTTP $http_code"
    cat "$cron_tmp" 2>/dev/null || true
    echo
    failures=$((failures + 1))
  else
    echo "OK: cron worker HTTP 200"
    cat "$cron_tmp"
    echo
  fi
else
  echo "==> cron provisioning (skip: set CRON_SECRET to test)"
  http_code="$(curl -sS -o /dev/null -w "%{http_code}" "$BASE_URL/api/cron/provisioning")"
  if [[ "$http_code" != "401" ]]; then
    echo "WARN: unauthenticated cron returned HTTP $http_code (expected 401)"
  else
    echo "OK: unauthenticated cron returns 401"
  fi
fi

if [[ "$failures" -gt 0 ]]; then
  echo "smoke-pre-key: $failures check(s) failed"
  exit 1
fi

echo "smoke-pre-key: all checks passed"
exit 0