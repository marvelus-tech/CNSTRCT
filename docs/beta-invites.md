# Private beta invites and waitlist

BizOS can run in **private beta** mode: signed-in owners who are not on the allowlist cannot start new triage or construct flows. Existing businesses and the Cmd center stay available.

## Turn gating on (production)

Set on Vercel (Production):

| Variable | Purpose |
| --- | --- |
| `BETA_GATING_ENABLED` | Set to `true` to enforce the allowlist for new triage and construct. |
| `BETA_ALLOWLIST_EMAILS` | Optional comma-separated invite emails (case-insensitive). Fast path without SQL. |

Requires `DATABASE_URL` or `POSTGRES_URL` (Neon) like the rest of the app.

## Add invite emails (v1)

### Option A: environment variable

Add the address to `BETA_ALLOWLIST_EMAILS`, redeploy or sync env, then ask the owner to sign in again.

Example:

```text
BETA_ALLOWLIST_EMAILS=ada@example.com,ben@example.com
```

### Option B: database table `beta_allowlist`

Run SQL against the Neon database (same connection as `DATABASE_URL`):

```sql
INSERT INTO beta_allowlist (email, added_at, note)
VALUES ('ada@example.com', (EXTRACT(EPOCH FROM NOW()) * 1000)::bigint, 'founder wave 1')
ON CONFLICT (email) DO NOTHING;
```

Emails are stored lowercase. Env allowlist and table rows are combined (either match grants access).

## Public waitlist

- Marketing: `/waitlist` and hero CTA **Join waitlist**
- API: `POST /api/waitlist` with `{ "email", "verticalInterest?", "sourcePage?" }`
- Rows live in `waitlist_entries`

Export waitlist (no admin UI in v1):

```sql
SELECT email, vertical_interest, source_page, created_at
FROM waitlist_entries
ORDER BY created_at ASC;
```

`created_at` is Unix time in milliseconds.

## What stays open when gated

| Flow | Allowlisted signed-in | Not allowlisted signed-in |
| --- | --- | --- |
| Cmd center with existing businesses | Yes | Yes |
| `/workspace/*` | Yes | Yes |
| New `/triage`, `/opportunities`, `/constructing` | Yes | Blocked with waitlist CTA |
| Anonymous `/triage` questions | Yes (until sign-in) | Yes (until sign-in) |

## Turn gating off

Unset `BETA_GATING_ENABLED` or set it to anything other than `true`. Local demo mode typically leaves gating off.