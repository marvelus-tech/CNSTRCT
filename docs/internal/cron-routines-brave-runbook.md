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