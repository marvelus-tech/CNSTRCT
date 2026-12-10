# Workspace Dashboard design evidence

Design references captured while building the Cmd center **Dashboard** tab (executive summary, stage strip, detail table, activity timeline). Lazyweb MCP was not configured in the build environment; patterns below cite public web sources from a deliberate search for SaaS executive pipeline dashboards.

## What we are solving

Operators need one place to read **credits spent**, **revenue booked**, **open pipeline**, and **stalled** work without a permanent KPI strip in the workspace header. The Dashboard tab owns that story; other ops tabs share the same soft card chrome.

## Pattern 1: Anchor row, then trend, then action lists (Strkr)

**Source:** [Strkr dashboard design](https://strkr.io/features/dashboard-design) (web).

- Three to four **anchor tiles** at the top: single number, short hint, consistent type scale.
- Middle band: shape of the business (pipeline mix, activity over time).
- Bottom band: rows you can act on (leads, tasks, ledger lines).

**BizOS mapping:** `workspace-summary-card` is the anchor row. Stage tabs + `workspace-stage-detail` are the middle/bottom bands. We keep v1 charts lightweight (CSS timeline bars, no new chart library).

## Pattern 2: Status before composition (ORM executive dashboard)

**Source:** [ORM executive dashboard guide](https://orm-tech.com/blog/executive-dashboard/) (web).

- Row 1: headline metrics against a reference (plan, prior period, or seasonal pace).
- Row 2: how the number is composed (carry-over vs in-quarter, stage mix).
- Every figure ships with **comparison context**, not a naked integer.

**BizOS mapping:** Summary metrics include hints (`% of cap`, `N open leads`, `Set deal value on win`). Pipeline stage shows open $ in the tab summary; Revenue stage shows booked $ and ledger drill-down.

## Pattern 3: Sales leader single screen (Beamline / Lintel)

**Sources:** [Beamline sales dashboard block](https://beamline.io/components/sales-dashboard) (web); [Lintel B2B pipeline case study](https://contra.com/p/vvqkvROm-lintel-sales-pipeline-dashboard-for-a-b2-b-saa-s) (web).

- KPI row: closed won, coverage, win rate (we use credits, revenue, open pipeline, stalled).
- **Pipeline by stage** as ranked bars or table, not a separate nav destination.
- Filterable table directly under the overview for day-to-day work.

**BizOS mapping:** Pipeline is a **stage** inside Dashboard, not its own icon tab. `WorkspaceDataTable` lists leads with value/stage; stage strip switches scope without leaving the tab.

## Visual system (soft UI)

| Token / class | Role |
|---------------|------|
| `WorkspaceSoftCard`, `rounded-2xl`, `border-border/60`, `shadow-sm` | Reference-style cards on `--background` canvas |
| `.workspace-display-metric` | Tabular currency and counts in the summary grid |
| `.workspace-section-title` | Stage detail headings |
| Semantic tones `positive` / `active` / `warning` / `neutral` | Legend swatches aligned to revenue, pipeline, credits, stalled |

Stage strip reuses `workspace-ops-tablist--scroll` for narrow viewports. Timeline segments use `prefers-reduced-motion` friendly static bars (see `workspace-activity-timeline.tsx`).

## Interaction model

1. Default workspace view: **Dashboard** (`workspace-shell` initial state).
2. Deep link: `#dashboard` with optional `?stage=pipeline|revenue|…` (`parseWorkspaceDeepLink`).
3. Selecting a stage updates the detail card and syncs the URL query without a full navigation.

## Out of scope for v1 mimicry

- Literal PR-spend / "wasted %" copy from unrelated references.
- Dollar amounts on agent token usage (credits only until estimates exist).
- Third-party chart libraries; sparklines on Revenue are optional follow-up.

## Verification

- Unit: `src/lib/workspace-dashboard-metrics.test.ts`, nav/deep link in `src/lib/workspace-utils.test.ts`.
- E2E: `e2e/workspace-dashboard.spec.ts` (default tab, no header KPI strip, stage switch).
- Header capture script: `scripts/capture-workspace-header.mjs` asserts dashboard panel, rejects KPI strip.

## Lazyweb follow-up

When Lazyweb MCP is available locally, re-run searches such as `executive dashboard pipeline timeline` (desktop) and append 2–3 screenshot-backed references to this doc per the Lazyweb skill routing (`lazyweb-lite-design-research` or `lazyweb-quick-search`).