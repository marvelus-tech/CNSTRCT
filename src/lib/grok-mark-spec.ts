/**
 * Authoritative Grok orb mark geometry (viewBox 0 0 100 100).
 * Used by GrokBotFace, hero decal, tests, and proof overlays.
 */

export const GROK_MARK_VIEWBOX_SIZE = 100;

export const GROK_MARK_DISC = {
  cx: 50,
  cy: 50,
  r: 46,
} as const;

export const GROK_MARK_INK_BODY_GRADIENT = {
  cx: "34%",
  cy: "30%",
  r: "78%",
} as const;

export const GROK_MARK_PAPER_HIGHLIGHT_GRADIENT = {
  cx: "68%",
  cy: "72%",
  r: "48%",
} as const;

/** Paper ink for eye fills on dark / ink disc. */
export const GROK_MARK_PAPER_FILL = "#f6f4ef";

export type GrokMarkEyeSide = "left" | "right";

export type GrokMarkEyeSpec = {
  side: GrokMarkEyeSide;
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  rotateDeg: number;
  rotateCx: number;
  rotateCy: number;
};

/** Resting eyes — do not equalize width; right ~1.52× wider than left. */
export const GROK_MARK_EYES: readonly [GrokMarkEyeSpec, GrokMarkEyeSpec] = [
  {
    side: "left",
    x: 17.47,
    y: 16.51,
    width: 6.75,
    height: 21.93,
    rx: 3.37,
    rotateDeg: 25.2,
    rotateCx: 20.845,
    rotateCy: 27.475,
  },
  {
    side: "right",
    x: 35.44,
    y: 20.75,
    width: 10.23,
    height: 21.29,
    rx: 5.11,
    rotateDeg: 26.66,
    rotateCx: 40.555,
    rotateCy: 31.395,
  },
];

export const GROK_MARK_EYE_MIN_HEIGHT_RATIO = 0.72;

/** Disc bbox in target-orb-and-eyes.png for proof calibration. */
export const GROK_TARGET_ORB_REF_MAP = {
  pxCx: 93,
  pxCy: 110,
  pxR: 68,
} as const;

export type GrokEyeAabb = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export type GrokMarkEyeBounds = {
  left: GrokEyeAabb;
  right: GrokEyeAabb;
  minDiscEdgeInset: number;
};

export function grokMarkEyeTransform(eye: GrokMarkEyeSpec): string {
  return `rotate(${eye.rotateDeg} ${eye.rotateCx} ${eye.rotateCy})`;
}

export function grokMarkEyeAtHeight(
  eye: GrokMarkEyeSpec,
  height: number,
): Pick<GrokMarkEyeSpec, "x" | "y" | "width" | "height" | "rx"> {
  const h = height;
  return {
    x: eye.x,
    y: eye.rotateCy - h / 2,
    width: eye.width,
    height: h,
    rx: eye.rx,
  };
}

/** Corners after SVG rotate(deg, rotateCx, rotateCy) on axis-aligned rect. */
export function grokMarkEyeCorners(
  eye: GrokMarkEyeSpec,
  height = eye.height,
): [number, number][] {
  const { x, y, width } = grokMarkEyeAtHeight(eye, height);
  const h = height;
  const corners: [number, number][] = [
    [x, y],
    [x + width, y],
    [x + width, y + h],
    [x, y + h],
  ];
  const { rotateDeg, rotateCx, rotateCy } = eye;
  const rad = (rotateDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return corners.map(([px, py]) => {
    const dx = px - rotateCx;
    const dy = py - rotateCy;
    return [rotateCx + dx * cos + dy * sin, rotateCy - dx * sin + dy * cos] as [
      number,
      number,
    ];
  });
}

function discEdgeInsetAt(x: number, y: number): number {
  const { cx, cy, r } = GROK_MARK_DISC;
  return r - Math.hypot(x - cx, y - cy);
}

function aabbFromCorners(corners: [number, number][]): GrokEyeAabb {
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

export function grokMarkEyeBounds(
  heights?: Partial<Record<GrokMarkEyeSide, number>>,
): GrokMarkEyeBounds {
  const [leftSpec, rightSpec] = GROK_MARK_EYES;
  const leftH = heights?.left ?? leftSpec.height;
  const rightH = heights?.right ?? rightSpec.height;
  const leftCorners = grokMarkEyeCorners(leftSpec, leftH);
  const rightCorners = grokMarkEyeCorners(rightSpec, rightH);
  const minDiscEdgeInset = Math.min(
    ...[...leftCorners, ...rightCorners].map(([x, y]) => discEdgeInsetAt(x, y)),
  );
  return {
    left: aabbFromCorners(leftCorners),
    right: aabbFromCorners(rightCorners),
    minDiscEdgeInset,
  };
}

export type GrokMarkEyeSvgOptions = {
  stroke?: string;
  strokeWidth?: number;
  gaze?: { x: number; y: number };
  heights?: Partial<Record<GrokMarkEyeSide, number>>;
  fill?: string;
};

/** Debug / proof overlay — same rects + rotate as production markup. */
export function grokMarkEyeSvg(options: GrokMarkEyeSvgOptions = {}): string {
  const {
    stroke = "#00e5ff",
    strokeWidth = 0.45,
    gaze = { x: 0, y: 0 },
    heights,
    fill = "none",
  } = options;
  const rects = GROK_MARK_EYES.map((eye) => {
    const h = heights?.[eye.side] ?? eye.height;
    const geom = grokMarkEyeAtHeight(eye, h);
    const strokeAttr =
      fill === "none" ? `stroke="${stroke}" stroke-width="${strokeWidth}"` : "";
    return `<rect x="${geom.x}" y="${geom.y}" width="${geom.width}" height="${geom.height}" rx="${geom.rx}" fill="${fill}" ${strokeAttr} transform="${grokMarkEyeTransform(eye)}"/>`;
  }).join("");
  return `<g class="grok-mark__eyes" transform="translate(${gaze.x} ${gaze.y})">${rects}</g>`;
}

export type GrokMarkEyeReactProps = {
  eye: GrokMarkEyeSpec;
  height: number;
  className?: string;
};

export function grokMarkEyeRectProps({ eye, height, className }: GrokMarkEyeReactProps) {
  const geom = grokMarkEyeAtHeight(eye, height);
  return {
    className,
    x: geom.x,
    y: geom.y,
    width: geom.width,
    height: geom.height,
    rx: geom.rx,
    transform: grokMarkEyeTransform(eye),
  };
}