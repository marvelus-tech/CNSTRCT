# Next smoke test matrix

Production host: https://cnstrct-mu.vercel.app

Always **destroy** test businesses after verification. Orgo deprovision scopes to `cnstrct-{businessId}`. **Never** delete archived computer **Penlopi**.

## Construct + destroy per templateId

| templateId | Construct (`/constructing?template=`) | Assert | Teardown |
|------------|---------------------------------------|--------|----------|
| `content-clipping` | paid user, POST `/api/business` | Bizzie + Ken + Rae; routines scheduled | DELETE business |
| `marketplace-local-flip` | same | Bizzie + Cole + Dana | DELETE business |
| `marketplace-ship-flip` | same | Bizzie + Miles + Ivy | DELETE business |
| `liquidation-reseller` | same | Bizzie + Pax + Lena | DELETE business |
| `amazon-influencer` | same | Bizzie + Trev + Sage | DELETE business |
| `home-services` | same | Bizzie + Mara + Jules | DELETE business |
| `gov-contract-broker` | POST must **400** (not live) | blueprint validates in unit tests only | n/a |
| `mobile-detailing` | POST must **400** | blueprint exists for fixtures | n/a |
| `estate-clearance` | POST must **400** | blueprint exists for fixtures | n/a |

## API redaction spot check

After construct on any live template:

1. `GET /api/desk?businessId=` returns agents with empty `instructions` and routines with empty `prompt`.
2. `POST /api/business` response agents have empty `instructions`.

## Opportunity board

1. Signed-in user with triage complete sees **9** cards, **6** live.
2. `gov-contract-broker` shows Soon with risk/capital chips.
3. Live card opens `/constructing?template={id}`.

## Unit tests (CI)

- `pnpm test`: `validateBlueprint` for all templateIds in `BLUEPRINTS`.
- `pnpm build`: typecheck + Next build.