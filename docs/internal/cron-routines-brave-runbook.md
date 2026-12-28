# Cron routines and provisioning (operator runbook)

**Prod:** https://cnstrct-mu.vercel.app  
**Never paste `CRON_SECRET` in git or chat.** Set it only in Vercel Production and cron-job.org.

## Vercel Hobby

`vercel.json` intentionally omits a `crons` block. Sub-daily schedules (`*/5`, `*/15`) fail Hobby deploys. Use **cron-job.org** (or similar) for both workers.

| Job | URL | Schedule | Auth |
| --- | --- | --- | --- |
| BizOS provisioning cnstrct-mu | `GET /api/cron/provisioning` | Every **10** minutes | `Authorization: Bearer <CRON_SECRET>` |
| BizOS routines cnstrct-mu | `GET /api/cron/routines` | Every **15** minutes | Same bearer |

Time zone on cron-job.org: **Australia/Melbourne** (or your ops zone).

## Verify

```bash
CRON_SECRET=… ./scripts/smoke-pre-key.sh
CRON_SECRET=… ./scripts/smoke-routines-cron.sh
```

**Pass:** HTTP **200**, JSON `"ok": true`. Routines response includes `checked`, `queued`, `skipped`.

**401:** Production `CRON_SECRET` on Vercel does not match the external scheduler header value.

## Vercel Pro (optional)

Add to `vercel.json` crons (example): provisioning `*/5 * * * *`, routines `*/15 * * * *`. Remove duplicate external jobs after deploy.

See [DEPLOY.md](../DEPLOY.md) for full worker cadence strategy.
## Failures

Each routine and each idle-computer check is isolated. If one item fails, the remaining items still run and `/api/cron/routines` returns HTTP **200** with `partial: true` and the failed IDs. A failure that prevents a whole pass returns HTTP **503** with `ok: false`.

If Neon rejects queries because the account or project exceeded its quota, the routines and provisioning endpoints return **503** with `error: "database_quota_exceeded"`. Check usage in Neon. Restore access by waiting for the monthly quota reset or asking the owner to approve a plan upgrade. Application code and database migrations are applied automatically when the database opens; do not run migrations manually to work around this error.

Neon Free suspends idle compute after five minutes. When restoring the external jobs, align provisioning and routines to the same times where possible. Reducing both jobs to once an hour, aligned at the top of the hour, lets the database sleep between runs. Routine and provisioning recovery will be delayed accordingly. External schedule changes are made separately by the owner.
