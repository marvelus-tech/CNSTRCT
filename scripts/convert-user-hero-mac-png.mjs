#!/usr/bin/env node
/**
 * Dev utility: convert user JPG (fake checkerboard) → RGBA hero PNG.
 * Production hero uses the committed file in public/hero-mac/; run only when art updates.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src =
  process.argv[2] ??
  "/cursor/stores/self/media/biz-os-mac-hero/hero-computer-user-final.jpg";
const dest =
  process.argv[3] ?? path.join(repoRoot, "public/hero-mac/biz-os-mini-computer-exact.png");
const maxWidth = Number(process.argv[4] ?? 512);

const py = `
from collections import deque
from PIL import Image
import sys
import numpy as np

src, dest, max_w = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert("RGB")
arr = np.array(im, dtype=np.uint8)
h, w = arr.shape[:2]

r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
spread = np.maximum.reduce([r, g, b]).astype(np.int16) - np.minimum.reduce([r, g, b]).astype(np.int16)
mean = (r.astype(np.int16) + g.astype(np.int16) + b.astype(np.int16)) / 3.0

# Fake checkerboard: neutral light grays / white baked into the JPG.
def is_checker(px_r, px_g, px_b):
    s = max(px_r, px_g, px_b) - min(px_r, px_g, px_b)
    m = (int(px_r) + int(px_g) + int(px_b)) / 3.0
    return s <= 14 and m >= 204.0

bg = np.zeros((h, w), dtype=bool)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        if is_checker(r[y, x], g[y, x], b[y, x]) and not bg[y, x]:
            bg[y, x] = True
            q.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if is_checker(r[y, x], g[y, x], b[y, x]) and not bg[y, x]:
            bg[y, x] = True
            q.append((y, x))

while q:
    y, x = q.popleft()
    for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
        if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx]:
            if is_checker(r[ny, nx], g[ny, nx], b[ny, nx]):
                bg[ny, nx] = True
                q.append((ny, nx))

alpha = np.where(bg, 0, 255).astype(np.uint8)
# Soften 1px fringe: demote pixels that look like neutral gray but touch transparency
for _ in range(2):
    edge = np.zeros_like(bg)
    for y in range(h):
        for x in range(w):
            if alpha[y, x] == 0:
                continue
            if alpha[y, x] > 0 and (
                (y == 0 or alpha[y - 1, x] == 0)
                or (y == h - 1 or alpha[y + 1, x] == 0)
                or (x == 0 or alpha[y, x - 1] == 0)
                or (x == w - 1 or alpha[y, x + 1] == 0)
            ):
                if spread[y, x] <= 18 and mean[y, x] >= 198:
                    edge[y, x] = True
    alpha[edge] = 0

rgba = np.dstack([arr, alpha])
out = Image.fromarray(rgba, "RGBA")
bbox = out.getbbox()
if not bbox:
    raise SystemExit("no opaque pixels after keying")
out = out.crop(bbox)
ow, oh = out.size
if ow > max_w:
    nh = max(1, round(oh * (max_w / ow)))
    out = out.resize((max_w, nh), Image.Resampling.LANCZOS)

out.save(dest, optimize=True)
print(f"Wrote {dest} size={out.size}")
`;

const result = spawnSync("python3", ["-c", py, src, dest, String(maxWidth)], {
  encoding: "utf8",
  cwd: repoRoot,
});
if (result.status !== 0) {
  console.error(result.stderr || result.stdout);
  process.exit(result.status ?? 1);
}
process.stdout.write(result.stdout);