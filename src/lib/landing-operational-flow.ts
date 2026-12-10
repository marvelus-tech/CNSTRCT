export type OperationalFlowStepTone = "a" | "b" | "c" | "d";

export type OperationalFlowStep = {
  id: string;
  label: string;
  hint: string;
  tone: OperationalFlowStepTone;
  gradientStops: readonly [string, string, string];
};

/** Default 3-stop fills by tone (hex gradient); steps may override (e.g. first-win). */
export const OPERATIONAL_FLOW_GRADIENTS: Record<
  OperationalFlowStepTone,
  readonly [string, string, string]
> = {
  a: ["#e85d04", "#f97316", "#fda4af"],
  b: ["#2563eb", "#22d3ee", "#a5b4fc"],
  c: ["#059669", "#6ee7b7", "#bbf7d0"],
  d: ["#94a3b8", "#64748b", "#c4b5fd"],
} as const;

export const LANDING_OPERATIONAL_FLOW_COPY = {
  eyebrow: "Out of the box",
  title: "A full operating loop, already running.",
  lead: "BizOS stands up your public face. Founding bots run the playbook. You approve what goes out.",
  footnote:
    "Every niche gets its own flows. This is the default acquisition loop your founding team orchestrates on day one. You can swap steps later as the business matures.",
} as const;

/** Full activity ring (~28–32 labels); loop step labels repeat at even spacing. */
export const LANDING_BOT_ACTIVITY_RING: readonly string[] = [
  "Site goes live",
  "Fit check",
  "First outreach",
  "Follow-up",
  "Inbox triage",
  "Leads come in",
  "Reply drafting",
  "Send approval",
  "Meeting booked",
  "Ad refresh",
  "Social post",
  "First win",
  "Lead scoring",
  "Calendar sync",
  "Meeting prep",
  "CRM update",
  "Site goes live",
  "Night shift",
  "Pipeline review",
  "Research",
  "First outreach",
  "Landing tweak",
  "Analytics readout",
  "Leads come in",
  "Partner intro",
  "Handoff note",
  "Meeting booked",
  "First win",
] as const;

/**
 * Spokes for the landing wheel (~20° step, 18 labels → ~9 phrases in the right arc).
 * Slot 0 = east (3 o'clock): "Site goes live".
 */
export const LANDING_BOT_ACTIVITY_RING_WHEEL: readonly string[] = [
  "Site goes live",
  "Fit check",
  "First outreach",
  "Follow-up",
  "Inbox triage",
  "Leads come in",
  "Partner intro",
  "Handoff note",
  "Meeting booked",
  "First win",
  "Send approval",
  "Meeting prep",
  "Ad refresh",
  "Social post",
  "Pipeline review",
  "Night shift",
] as const;

/** Repeat base wheel labels for a tighter angular step (2× → 32 spokes ~11.25°). */
export function wheelRingDense<T extends string>(
  base: readonly T[],
  repeats = 2,
): readonly T[] {
  const out: T[] = [];
  for (let i = 0; i < repeats; i++) {
    out.push(...base);
  }
  return out;
}

export const LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE = wheelRingDense(
  LANDING_BOT_ACTIVITY_RING_WHEEL,
  2,
);

/**
 * Index of `label` in `ring`, scanning from `startHint` (wraps). Returns -1 if missing.
 */
export function ringIndexForAcquisitionLabel(
  label: string,
  ring: readonly string[],
  startHint = 0,
): number {
  if (ring.length === 0) return -1;
  for (let offset = 0; offset < ring.length; offset++) {
    const i = (startHint + offset) % ring.length;
    if (ring[i] === label) return i;
  }
  return -1;
}

export const LANDING_OPERATIONAL_FLOW_STEPS: readonly OperationalFlowStep[] = [
  {
    id: "site-live",
    label: "Site goes live",
    hint: "Public page and contact path exist",
    tone: "a",
    gradientStops: OPERATIONAL_FLOW_GRADIENTS.a,
  },
  {
    id: "first-outreach",
    label: "First outreach",
    hint: "Personalized intro (you approve sends)",
    tone: "b",
    gradientStops: OPERATIONAL_FLOW_GRADIENTS.b,
  },
  {
    id: "leads-in",
    label: "Leads come in",
    hint: "Forms, email, or local demand signals",
    tone: "c",
    gradientStops: OPERATIONAL_FLOW_GRADIENTS.c,
  },
  {
    id: "meeting-booked",
    label: "Meeting booked",
    hint: "Calendar or call scheduled",
    tone: "d",
    gradientStops: OPERATIONAL_FLOW_GRADIENTS.d,
  },
  {
    id: "first-win",
    label: "First win",
    hint: "Customer signed or partnership started",
    tone: "a",
    gradientStops: ["#ea580c", "#db2777", "#c4b5fd"],
  },
] as const;