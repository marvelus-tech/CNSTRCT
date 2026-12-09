# Grok bot eye handoff (authoritative)

**Target reference (orb + eyes):** `media/grokbot-reference/target-orb-and-eyes.png` in project store — dark sphere with soft **lower-right** gray highlight; two **identical parallel white pills** in the upper-left, tilt ~35–40° clockwise from vertical; **left pill higher** and nearer the rim; gap ≈ one pill width.

Supplement: `authoritative-eye-ref.jpg` for flat pill silhouette only. **Do not** ship asymmetric 8×15 / 8×23 from #209 (reads “poked in the eye” at FAB sizes).

## Resting eye geometry (viewBox 0–100, disc r=50 at 50,50)

| Constant | Value |
|----------|-------|
| `GROK_EYE_TILT_DEG` | **37** |
| `GROK_EYE_WIDTH` | **8** |
| `GROK_EYE_HEIGHT_REST` | **23** (same on both pills, ~23% diameter) |
| `GROK_EYE_REST.outer` (screen-left) | **cx 25.4, cy 28.6** |
| `GROK_EYE_REST.inner` (screen-right) | **cx 34.2, cy 31.6** |
| `GROK_EYE_MIN_HEIGHT_RATIO` | **0.72** (blink / expression floor) |

Pills: rounded rects, `rx = width/2`. Flat white fill, no recess shadow.

### Geometry notes

- Shared tilt; long axes parallel.
- **Identical** width and height at rest — no inner/outer height split.
- Left (outer) **higher** (`cy` smaller), nearer top-left rim.
- Inter-pill center gap ≈ **1× pill width** (see `grokEyeBounds().centerGap`).
- Expressions scale **height only**; width fixed. **Squint removed** from idle cycle; floor via `GROK_EYE_MIN_HEIGHT_RATIO`.

## Orb (gray-dark)

CSS tokens in `globals.css`: lighter **upper-left sheen**, darker **rim**, **lower-right** highlight via stacked SVG radial gradients + `.grok-bot-face__disc-highlight` (visible at 20–48px).

## Gaze at rest

`lookBias="left"`: eyes group `translate(0, 0)`; subtle wander only after mount.

## Tests

`grokEyeBounds()` — symmetric heights, tilt 35–40°, upper-left quadrant, rim insets, center gap.

## Proof

`scripts/grok-orb-curious-proof.mjs` → `/opt/cursor/artifacts/grok-orb-curious-proof.png`

Updated: 10 Dec 2026 — symmetric curious pills + stronger gray-dark orb (post-#209 tune).