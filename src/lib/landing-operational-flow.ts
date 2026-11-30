export type OperationalFlowStepTone = "a" | "b" | "c" | "d";

export type OperationalFlowStep = {
  id: string;
  label: string;
  hint: string;
  tone: OperationalFlowStepTone;
};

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
  },
  {
    id: "leads-in",
    label: "Leads come in",
    hint: "Forms, email, or local demand signals",
    tone: "b",
  },
  {
    id: "fit-check",
    label: "Fit check",
    hint: "Agents filter who is worth a reply",
    tone: "c",
  },
  {
    id: "first-outreach",
    label: "First outreach",
    hint: "Personalized intro (you approve sends)",
    tone: "d",
  },
  {
    id: "follow-up",
    label: "Follow-up",
    hint: "Nurture until they respond",
    tone: "a",
  },
  {
    id: "meeting-booked",
    label: "Meeting booked",
    hint: "Calendar or call scheduled",
    tone: "b",
  },
  {
    id: "first-win",
    label: "First win",
    hint: "Customer signed or partnership started",
    tone: "c",
  },
] as const;