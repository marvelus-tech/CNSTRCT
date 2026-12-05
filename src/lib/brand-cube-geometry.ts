/** Isometric Biz OS cube wordmark geometry (distinct from rounded business hex). */

export const CUBE_WORDMARK_VIEWBOX = "0 0 240 216";

/** Outer cube silhouette for stroke-less filled faces. */
export const CUBE_OUTLINE_PATH =
  "M 120 12 L 204 52 L 204 132 L 120 172 L 36 132 L 36 52 Z";

/** Visible top face (optional fill; often same black as sides). */
export const CUBE_TOP_FACE_PATH = "M 120 12 L 204 52 L 120 92 L 36 52 Z";

/** Front-left face — primary "Biz" plane. */
export const CUBE_LEFT_FACE_PATH = "M 36 52 L 120 92 L 120 172 L 36 132 Z";

/** Front-right face — "OS" plane. */
export const CUBE_RIGHT_FACE_PATH = "M 120 92 L 204 52 L 204 132 L 120 172 Z";

/** Vertical extent used for hero spacer math (viewBox units). */
export const CUBE_WORDMARK_HEIGHT = 216;

/** Approximate width for layout (viewBox units). */
export const CUBE_WORDMARK_WIDTH = 240;

export type CubeFaceTextLayout = {
  readonly transform: string;
  readonly fontSize: number;
  readonly x: number;
  readonly y: number;
  readonly text: string;
};

/** SVG transform placing serif text on the left isometric face. */
export const CUBE_BIZ_TEXT_LAYOUT: CubeFaceTextLayout = {
  text: "Biz",
  fontSize: 44,
  x: 48,
  y: 118,
  transform: "skewY(-28) rotate(-2 82 118)",
};

/** SVG transform placing "OS" on the right isometric face (reads after Biz at the corner). */
export const CUBE_OS_TEXT_LAYOUT: CubeFaceTextLayout = {
  text: "OS",
  fontSize: 40,
  x: 128,
  y: 138,
  transform: "rotate(58 158 138)",
};

export function cubeFacePathsClosed(): boolean {
  for (const path of [CUBE_TOP_FACE_PATH, CUBE_LEFT_FACE_PATH, CUBE_RIGHT_FACE_PATH, CUBE_OUTLINE_PATH]) {
    if (!path.trim().endsWith("Z")) return false;
  }
  return true;
}