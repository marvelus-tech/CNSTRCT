# Day-zero production smoke

**Prod:** https://cnstrct-mu.vercel.app

After deploy, prove first-open workspace feels alive without the owner typing first.

## Steps

1. Sign in with a test account (not production client data).
2. Run triage if needed, construct a **live** template (e.g. `marketplace-local-flip` or `content-clipping`).
3. Wait until command center shows **ready** (Orgo/Treg/Composio jobs green or acceptable partial per your beta policy).
4. Open workspace **without sending a chat message**.
5. Confirm:
   - Bizzie left a **welcome / first steps** message in chat.
   - **Pins** shows seeded starter cards (not empty).
   - **Routines** lists per-routine schedule labels and a **next** time in your time zone.
6. Optional: `CRON_SECRET=… ./scripts/smoke-routines-cron.sh` returns HTTP 200.
7. **Destroy business** in command center when finished (smoke cleanup).

Record date, `biz_*` id, template, and pass/fail in project notes. Do not paste secrets.

## Routines cron (Hobby)

Configure cron-job.org job `BizOS routines cnstrct-mu` per [DEPLOY.md](./DEPLOY.md) (GET `/api/cron/routines` every 15 minutes with `Authorization: Bearer <CRON_SECRET>`).