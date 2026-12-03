# Production smoke checklist (BizOS)

**Canonical app URL:** https://cnstrct-mu.vercel.app

Run this after a production deploy (or against local `pnpm start` with production env vars).

## Banners

- **Hosted demo:** With `DATABASE_URL` or `POSTGRES_URL` set, the amber ephemeral-storage banner should be **absent**. It still shows if production has no database URL, or if a non-local site is running SQLite under `/tmp`.
- **Billing:** Without Stripe keys, expect **Billing activates soon.** Construction should still complete.

## Flow

1. **`/`** Landing loads. **Start** explores triage without login. **Log in** lands on **`/command-center`** (no triage).
2. **`/command-center`** **Start new business** → fresh **`/triage?intent=new`** → **`/opportunities`** → construct.
3. **`/triage`** Eight questions save; then redirect to opportunities.
4. **`/opportunities`** Shows live paths that fit triage answers (up to six) plus **Soon** cards. Excluded live paths appear in **Didn't fit your answers**. Try **`content-clipping`** or **`home-services`** if shown.
5. **`/constructing?template=home-services`** (or another eligible live id) finishes and lands on command center with a new business.
6. Repeat **Start new business** with a different eligible **`templateId`**. Orchestrator is always **Bizzie**.
7. **`/command-center`** Lists your businesses with team names, Gmail and Orgo status, workspace and public site links. Below `lg` (1024px), use the bottom tab bar (Businesses, Profile, Settings); from `lg` up, the 240px left rail returns.
8. **`/workspace/[businessId]`** Chat is Bizzie only. Team, connections, and computers show real statuses (`not configured` with no keys). Routines say planned. Message Bizzie, then approve or reject the specialist card. No timer fires a routine.
9. **`/b/[slug]`** Public site and lead form for your business slug.
10. **`/b/harbor-tradie-desk`** Seeded sample business always available (no prior session). Lead form saves to the database.

## API session check

- `GET /api/session` returns JSON for the signed-in demo user when the `cnstrct_sid` cookie is present.

With Neon configured, session and business rows should **survive a cold start and a redeploy**. Sandbox files under `/tmp` still do not. If production was rolled back to SQLite on `/tmp`, call `POST /api/auth/demo` or **Start** again after a reset, then re-run triage if the profile row is gone.

## Build parity

```bash
pnpm install
pnpm test
pnpm build
```