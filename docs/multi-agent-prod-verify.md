# Multi-agent live verification (production)

Use this checklist after deploy when validating Bizzie delegation with a live model.

## Prerequisites

1. Vercel env: `XAI_API_KEY` set (or `OPENAI_API_KEY` if that provider is active).
2. Connections tab shows **live** model (not mock-only) for the workspace owner.
3. Business provisioned with specialists; optional `ORGO_API_KEY` for shared VM shell.

## Manual chat path (about 5 minutes)

1. Open `/workspace/<businessId>` on production.
2. Send Bizzie: `Check the newest lead and draft an intro.`
3. Expect in chat:
   - Bizzie assistant text
   - `delegate` tool row
   - Matcher task activity and an approval card on shell or send steps
4. Open **Tasks** ops tab: task status `waiting_approval` or `running`, matcher name, instruction snippet.
5. Open **Computers**: specialists show connected when `orgo_computer_id` is set; Orgo errors surface in red if bash failed (no silent local fallback).

## Scripted smoke (demo auth hosts only)

Against a host where `POST /api/auth/demo` is allowed:

```bash
BASE_URL=https://your-preview.vercel.app node scripts/multi-agent-delegate-smoke.mjs
```

Production with Supabase auth: use the manual steps above; the script cannot sign in without a session cookie.

## Cron routines

```bash
curl -sS -H "Authorization: Bearer $CRON_SECRET" "$BASE_URL/api/cron/routines"
```

Expect `{ "ok": true, "checked": N, "queued": M, "skipped": K }`. Pause automatic runs from **Routines** ops tab; cron should skip paused businesses.