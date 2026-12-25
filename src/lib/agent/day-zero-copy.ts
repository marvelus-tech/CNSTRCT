import { LIVE_TEMPLATE_IDS } from "@/lib/copy";
import type { BusinessBlueprint } from "./blueprint";

export type DayZeroOpenerInput = {
  templateId: string;
  businessName: string;
  city: string;
  blueprint: BusinessBlueprint | null;
};

function specialistNames(blueprint: BusinessBlueprint | null) {
  const scout = blueprint?.roles.find((role) => role.role === "scout")?.name ?? "your scout";
  const matcher = blueprint?.roles.find((role) => role.role === "matcher")?.name ?? "your matcher";
  return { scout, matcher };
}

function flipOpener(input: DayZeroOpenerInput, scout: string, matcher: string): string {
  return [
    `Welcome. ${input.businessName} is ready in ${input.city}.`,
    "",
    "Your first 15 minutes:",
    "1. Open Connections and connect Gmail when you want to approve sends (draft-only is fine without it).",
    "2. Open Routines inside the Bizzie chat panel to see the next run time and use Queue if you want a run now.",
    "3. Read approval cards before you approve. Peek at Pins for saved searches and flip math.",
    "",
    `${scout} hunts deals; you take photos and meetups; ${matcher} drafts relist copy.`,
    "",
    "I queued this morning's brief and a first local sweep. You do not need to type anything to start.",
  ].join("\n");
}

function genericOpener(input: DayZeroOpenerInput, scout: string, matcher: string): string {
  const live = (LIVE_TEMPLATE_IDS as readonly string[]).includes(input.templateId);
  if (!live) {
    return [
      `Welcome. ${input.businessName} is ready.`,
      "",
      "Message me when you want to delegate. Every send, spend, and post waits on your approval.",
    ].join("\n");
  }
  return [
    `Welcome. ${input.businessName} is ready in ${input.city}.`,
    "",
    "Your first steps:",
    "1. Open Connections if you plan to approve email sends later.",
    "2. Open Routines inside the Bizzie chat panel to see the next scheduled run in your time zone.",
    `3. ${scout} researches; ${matcher} packages drafts; you approve everything.`,
    "",
    "I queued this morning's brief so you are not starting from a blank chat.",
  ].join("\n");
}

function verticalOpener(input: DayZeroOpenerInput, scout: string, matcher: string): string | null {
  const lines = (steps: string[]) =>
    [
      `Welcome. ${input.businessName} is ready in ${input.city}.`,
      "",
      "Your first steps:",
      ...steps.map((step, i) => `${i + 1}. ${step}`),
      "",
      "I queued this morning's brief so you are not starting from a blank chat.",
    ].join("\n");

  switch (input.templateId) {
    case "content-clipping":
      return lines([
        "Open Pins and skim the clip queue stub.",
        `Let ${scout} run a source cycle; approve edits before anything posts.`,
        "Every publish waits on your approval.",
      ]);
    case "marketplace-ship-flip":
      return lines([
        "Open Pins and read the ship-flip worksheet.",
        `Let ${scout} model freight; approve buys and listings yourself.`,
        `${matcher} drafts shipping-safe copy.`,
      ]);
    case "liquidation-reseller":
      return lines([
        "You need staging space and bid cash before pallets make sense.",
        `Open Pins for ${scout}'s watchlist stub.`,
        "Approve every bid and go-live.",
      ]);
    case "amazon-influencer":
      return lines([
        "Open Pins for the creator watch list.",
        `${matcher} drafts scripts with disclosure lines.`,
        "You film; approve uploads.",
      ]);
    case "home-services":
      return lines([
        "Open Pins and read the trade partner and intro draft stubs.",
        "Connect Gmail under Connections when you are ready to approve outreach.",
        `${scout} drafts partnership notes; ${matcher} packages homeowner intros for your approval.`,
      ]);
    default:
      return null;
  }
}

/** Customer-facing Bizzie opener shown once when provision becomes ready. */
export function dayZeroOpenerText(input: DayZeroOpenerInput): string {
  const { scout, matcher } = specialistNames(input.blueprint);
  if (input.templateId === "marketplace-local-flip") {
    return flipOpener(input, scout, matcher);
  }
  return verticalOpener(input, scout, matcher) ?? genericOpener(input, scout, matcher);
}