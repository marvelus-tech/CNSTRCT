# Grok bot eye handoff (authoritative)

Source: `/cursor/stores/self/media/grokbot-reference/authoritative-eye-ref.jpg` (not the orange grid capture). Use for **all** `GrokBotFace` instances.

## Resting eye geometry (viewBox 0–100, disc r=50 at 50,50)

| Constant | Value |
|----------|-------|
| `GROK_EYE_TILT_DEG` | **28** |
| `GROK_EYE_REST.outer` (screen-left, shorter) | **cx 20, cy 34, width 8, height 15** |
| `GROK_EYE_REST.inner` (screen-right, ~1.5× taller) | **cx 32, cy 38, width 8, height 23** |

Pills: rounded rects, `rx = width/2`. **Different heights required** — do not use a single shared `GROK_EYE_HEIGHT`.

### Geometry notes

- Shared **28°** clockwise tilt from vertical; long axes parallel.
- Outer pill: shorter, **higher** (smaller `cy`), closer to top-left rim.
- Inner pill: longer, **lower** (larger `cy`), more interior.
- Gap between pills ≈ one pill width at rest.
- Blink and squint/wide scale **height only** per pill (width fixed).

## Gaze at rest

`lookBias="left"`: eyes group `translate(0, 0)`. Gaze wander is **off** until overlay QA passes.

## Wrong reference

Avoid merged symmetric blob: `prod-wrong-eye.png`. Do not use 45° / 9×17 symmetric handoff.

## Tests

`grokEyeBounds()` in `grok-bot-face.tsx`: asymmetric heights, tilt 28, upper-left quadrant, rim insets.

## Proof overlay

`scripts/grok-eye-asymmetric-proof.mjs` → `/opt/cursor/artifacts/grok-eye-asymmetric-proof.png`

Updated: 10 Dec 2026