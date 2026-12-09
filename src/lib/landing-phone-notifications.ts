export type LandingPhoneNotification = {
  id: string;
  title: string;
  body: string;
  time: string;
  /** Optional status dot beside the card (green / amber). */
  status?: "ok" | "amber";
};

export const LANDING_PHONE_NOTIFICATIONS_COPY = {
  eyebrow: "From your phone",
  title: "Run a new business from your phone.",
  lead: "bizOS keeps the work moving while you are away. Updates land like phone alerts when outreach, content, and spend shift.",
} as const;

export const LANDING_PHONE_NOTIFICATIONS: readonly LandingPhoneNotification[] = [
  {
    id: "shops-contacted",
    title: "12 local shops contacted",
    body: "Outreach drafts are ready for your sign-off.",
    time: "2m ago",
    status: "ok",
  },
  {
    id: "post-live",
    title: "Your post is live",
    body: "Social post published on the schedule you approved.",
    time: "14m ago",
    status: "ok",
  },
  {
    id: "budget-nudge",
    title: "Ad spend nudged up",
    body: "bizOS raised daily budget within your cap.",
    time: "1h ago",
    status: "amber",
  },
] as const;