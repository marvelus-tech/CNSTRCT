# Hermes on Orgo: callback bridge (spike)

This document defines a minimal contract between a future Hermes (or other) worker on the shared Orgo VM and the BizOS server loop. Nothing in this spike installs Hermes or runs tasks on the VM yet.

## Goals

- Keep orchestration on the server (`loop.ts`, approvals, task rows).
- Allow a sidecar on Orgo to execute heavy scout work and post results back.
- Fail closed: no silent bypass of approvals or spend policy.

## Flow (target)

1. Bizzie `delegate` creates a `tasks` row and enqueues the specialist as today.
2. Optional future path: when `HERMES_ORGO_BRIDGE=enabled`, the server writes a job file on Orgo and signals the sidecar.
3. Sidecar runs Hermes with local tools, then `POST` report JSON to BizOS.
4. BizOS validates the report, updates the task, and enqueues a notice on the orchestrator.

## Callback

`POST /api/internal/orgo-agent/report`

Headers:

- `Authorization: Bearer $CRON_SECRET` or `x-cron-secret: $CRON_SECRET`

Body (JSON):

```json
{
  "taskId": "task_abc",
  "businessId": "biz_xyz",
  "agentRole": "scout",
  "status": "reported",
  "summary": "Found three detailers and saved notes/outreach.json",
  "artifacts": [{ "path": "notes/partners.md", "bytes": 420 }]
}
```

Current behavior: returns **501** with `implemented: false` after schema validation. See `src/app/api/internal/orgo-agent/report/route.ts`.

## Idempotency and timeouts

- `taskId` must match an open task for `businessId`.
- Duplicate reports with the same `taskId` and `status=reported` should no-op.
- Sidecar should stop after a platform timeout (suggest 10 minutes) and report `failed`.

## Security

- Callback uses the same secret as Vercel cron routes (`CRON_SECRET`).
- Do not expose the route on the public internet without that header.
- VM file drops must stay inside the business Orgo workspace.

## Non-goals for this spike

- Installing Hermes on Orgo.
- Replacing the specialist server-side tool loop.
- Per-specialist VMs (one shared VM per business remains).