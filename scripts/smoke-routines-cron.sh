#!/usr/bin/env bash
# Optional prod check: authorized GET /api/cron/routines (never log CRON_SECRET).
set -euo pipefail

BASE_URL="${BASE_URL:-https://cnstrct-mu.vercel.app}"
BASE_URL="${BASE_URL%/}"

failures=0

if [[ -n "${CRON_SECRET:-}" ]]; then
  cron_tmp="$(mktemp)"
  trap 'rm -f "$cron_tmp"' EXIT
  echo "==> cron routines (authorized)"
  http_code="$(
    curl -sS -o "$cron_tmp" -w "%{http_code}" \
      -H "Authorization: Bearer $CRON_SECRET" \
      "$BASE_URL/api/cron/routines"
  )"
  if [[ "$http_code" != "200" ]]; then
    echo "FAIL: /api/cron/routines HTTP $http_code"
    cat "$cron_tmp" 2>/dev/null || true
    echo
    failures=$((failures + 1))
  else
    echo "OK: routines cron HTTP 200"
    cat "$cron_tmp"
    echo
  fi
else
  echo "==> cron routines (skip: set CRON_SECRET to test)"
  http_code="$(curl -sS -o /dev/null -w "%{http_code}" "$BASE_URL/api/cron/routines")"
  if [[ "$http_code" != "401" ]]; then
    echo "WARN: unauthenticated routines cron returned HTTP $http_code (expected 401)"
  else
    echo "OK: unauthenticated routines cron returns 401"
  fi
fi

if [[ "$failures" -gt 0 ]]; then
  echo "smoke-routines-cron: $failures check(s) failed"
  exit 1
fi

echo "smoke-routines-cron: all checks passed"