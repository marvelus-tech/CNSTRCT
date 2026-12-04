export const DEFAULT_FLIP_RADIUS_KM = 20;
export const DEFAULT_FLIP_MIN_MARGIN_PCT = 25;

export const FLIP_PACK_REL = "notes/flip-pack.json";

export const FLIP_PHOTO_CHECKLIST = [
  "Wide shot in good light",
  "Close-up of defects",
  "Label or brand plate",
  "Honest condition line for the listing",
] as const;

export type FlipPackSettings = {
  city: string;
  radiusKm: number;
  minMarginPct: number;
};

export function defaultFlipPack(city: string): FlipPackSettings {
  return {
    city: city.trim() || "your area",
    radiusKm: DEFAULT_FLIP_RADIUS_KM,
    minMarginPct: DEFAULT_FLIP_MIN_MARGIN_PCT,
  };
}

export function parseFlipPack(raw: string, cityFallback: string): FlipPackSettings {
  try {
    const parsed = JSON.parse(raw) as Partial<FlipPackSettings>;
    return normalizeFlipPack({
      city: typeof parsed.city === "string" ? parsed.city : cityFallback,
      radiusKm: typeof parsed.radiusKm === "number" ? parsed.radiusKm : DEFAULT_FLIP_RADIUS_KM,
      minMarginPct: typeof parsed.minMarginPct === "number" ? parsed.minMarginPct : DEFAULT_FLIP_MIN_MARGIN_PCT,
    });
  } catch {
    return defaultFlipPack(cityFallback);
  }
}

export function normalizeFlipPack(input: FlipPackSettings): FlipPackSettings {
  return {
    city: input.city.trim().slice(0, 120) || "your area",
    radiusKm: clamp(Math.round(input.radiusKm), 5, 50),
    minMarginPct: clamp(Math.round(input.minMarginPct), 10, 50),
  };
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function marginUsd(resaleUsd: number, askUsd: number, pickupUsd: number) {
  return resaleUsd - askUsd - pickupUsd;
}

export function marginPct(resaleUsd: number, askUsd: number, pickupUsd: number) {
  if (resaleUsd <= 0) return 0;
  return Math.round((marginUsd(resaleUsd, askUsd, pickupUsd) / resaleUsd) * 100);
}

export function withinRadius(distanceKm: number, radiusKm: number) {
  return distanceKm <= radiusKm;
}

export type FlipSpendFields = {
  amountUsd: number;
  purpose: string;
  itemLabel?: string;
  askUsd?: number;
  resaleUsd?: number;
  pickupUsd?: number;
  distanceKm?: number;
};

export function flipSpendFromArgs(args: Record<string, unknown>): FlipSpendFields | null {
  const amountUsd = typeof args.amountUsd === "number" ? args.amountUsd : Number(args.amountUsd);
  if (!Number.isFinite(amountUsd)) return null;
  const purpose = String(args.purpose ?? "");
  const askUsd = numOrUndef(args.askUsd);
  const resaleUsd = numOrUndef(args.resaleUsd);
  const pickupUsd = numOrUndef(args.pickupUsd);
  const distanceKm = numOrUndef(args.distanceKm);
  const itemLabel = args.itemLabel ? String(args.itemLabel) : undefined;
  const hasFlipDetail =
    itemLabel || askUsd !== undefined || resaleUsd !== undefined || pickupUsd !== undefined || distanceKm !== undefined;
  if (!hasFlipDetail) return null;
  return {
    amountUsd,
    purpose,
    itemLabel,
    askUsd,
    resaleUsd,
    pickupUsd,
    distanceKm,
  };
}

function numOrUndef(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value === undefined || value === null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export function flipPackJson(settings: FlipPackSettings) {
  return JSON.stringify(normalizeFlipPack(settings), null, 2);
}