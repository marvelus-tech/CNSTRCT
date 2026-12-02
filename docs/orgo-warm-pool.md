# Orgo warm pool (design only)

**Status:** deferred — not implemented in app code.

## Problem

Cold-starting an Orgo Linux computer from template routinely takes **2–5 minutes**. Users already see honest progress UX in constructing and the command center; a warm pool would shorten *assignment* time, not template boot inside a net-new computer.

## Proposed model

1. Maintain **N** computers per `template_ref` in `pre-running` (or assigned-but-idle) state on the Orgo account.
2. On `POST /api/business`, **claim** one warm computer instead of always calling `createComputer`.
3. Cron **backfills** the pool when count drops below N.
4. Store mapping: `businessId` → claimed `computerId` + `workspaceId`.

## Webhooks (future)

Replace tight worker polling with Orgo event delivery so the provisioning worker wakes on `running` / `failed` transitions. Improves **detection latency**, not boot duration.

## Risks

- Orgo account **computer limits** and cost of idle VMs.
- Stale warm images when template version bumps — version pool keys with template ref + semver.
- Compliance: warm machines must not retain prior tenant data (re-image or ephemeral pool).

## When to promote

After lean templates ship and boot time is profiled in production ([docs/orgo-themes.md](./orgo-themes.md)).