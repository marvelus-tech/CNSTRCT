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
  lead: "You are not buying a chatbot. BizOS stands up a public face for your business, then your founding bots run a repeatable playbook while you approve what goes out the door.",
  diagramKicker: "Example flow: from live site to your first customer or partner",
  footnote:
    "Every niche gets its own flows. This is the default acquisition loop your founding team orchestrates on day one. You can swap steps later as the business matures.",
} as const;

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