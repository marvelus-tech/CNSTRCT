# Grok mark spec (authoritative)

**Single module:** `src/lib/grok-mark-spec.ts` — used by `GrokBotFace`, `GrokHeroDecal`, tests, proof scripts.

## viewBox `0 0 100 100`

### Disc
- `<circle cx="50" cy="50" r="46" />` (not r=50)

### Eyes (asymmetric — do not equalize width)

| Side | x | y | w | h | rx | rotate(deg cx cy) |
|------|---|---|---|---|----|-------------------|
| Left | 17.47 | 16.51 | 6.75 | 21.93 | 3.37 | **25.2** 20.845 27.475 |
| Right | 35.44 | 20.75 | 10.23 | 21.29 | 5.11 | **26.66** 40.555 31.395 |

Markup pattern (faithful render — **rotate on `<g>`, not on `<rect>`**):
```xml
<g transform="rotate(deg rotateCx rotateCy)">
  <rect x="…" y="…" width="…" height="…" rx="…" />
</g>
```
Blink/expression: scale **height** only; `x`, `width`, `rx`, and `g` rotate fixed; `y = rotateCy - height/2`.

Right pill ~**1.52×** wider; left higher and nearer rim.

### Ink disc shading
- Body radial: **cx 34% cy 30% r 78%**
- Paper highlight: **cx 68% cy 72% r 48%**
- Eye fill paper: **`#f6f4ef`** (`--grok-mark-paper`)

### Hero decal (`GrokHeroDecal`)
White disc + `<mask>` with eye rects as **black** holes (same geometry).

### Animation (GrokBotFace)
Expressions scale **height only** per eye; `x`, `width`, `rx`, and `rotate(…)` fixed; `y` recenters on `rotateCy`.

Updated: 10 Dec 2026 — authoritative mark replaces symmetric pill handoff.