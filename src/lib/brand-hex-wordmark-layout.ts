import { BRAND_HEX_PATH, BRAND_HEX_VIEWBOX } from "@/lib/brand-hex-path";

/** Front vertical corner of the implied cube (hex centerline). */
export const HEX_WORDMARK_CREASE_X = 50;

export { BRAND_HEX_PATH, BRAND_HEX_VIEWBOX };

export type HexFaceTextLayout = {
  readonly transform: string;
  readonly fontSize: number;
  readonly x: number;
  readonly y: number;
  readonly text: string;
};

/**
 * Left front plane: "Biz" runs up-right and ends at the crease (ref: OUTSIDE).
 * Coordinates in BRAND_HEX_VIEWBOX space.
 */
export const HEX_BIZ_TEXT_LAYOUT: HexFaceTextLayout = {
  text: "Biz",
  fontSize: 15.5,
  x: 7,
  y: 72,
  transform: "skewY(-32)",
};

/**
 * Right front plane: "OS" starts at crease, runs down-right (ref: THE BOX).
 */
export const HEX_OS_TEXT_LAYOUT: HexFaceTextLayout = {
  text: "OS",
  fontSize: 14.5,
  x: 49,
  y: 58,
  transform: "skewY(28)",
};

/** Clip to left half (inset slightly from crease so Biz does not cross). */
export const HEX_LEFT_FACE_CLIP_PATH = `M 0 0 H ${HEX_WORDMARK_CREASE_X} V 108.36 H 0 Z`;

/** Clip to right half from crease. */
export const HEX_RIGHT_FACE_CLIP_PATH = `M ${HEX_WORDMARK_CREASE_X} 0 H 100 V 108.36 H ${HEX_WORDMARK_CREASE_X} Z`;

export function hexWordmarkUsesBrandPath(): boolean {
  return BRAND_HEX_PATH.includes("M 100 36.3");
}