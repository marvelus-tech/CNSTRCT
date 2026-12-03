import { LIVE_TEMPLATE_IDS } from "@/lib/copy";

export type FirstStepsChecklist = {
  summaryTitle: string;
  steps: string[];
};

type SpecialistNames = {
  orchestrator: string;
  scout: string;
  matcher: string;
};

function checklist(summaryTitle: string, steps: string[]): FirstStepsChecklist {
  return { summaryTitle, steps };
}

function forTemplate(templateId: string, names: SpecialistNames): FirstStepsChecklist | null {
  const { scout, matcher } = names;
  switch (templateId) {
    case "content-clipping":
      return checklist("First 15 minutes (clipping studio)", [
        "Connect Gmail under Connections if you plan to approve outreach later.",
        `Open Computers and read ${scout}'s starter notes (niche and clip queue).`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `Approve cards from ${scout} and ${matcher} before anything publishes.`,
      ]);
    case "marketplace-local-flip":
      return checklist("First 15 minutes (local marketplace flip)", [
        "Connect Gmail under Connections if you plan to approve outreach later.",
        `Open Computers and read ${scout}'s starter notes (saved searches and flip math).`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `Approve cards from ${scout} and ${matcher}; you handle photos and meetups.`,
      ]);
    case "marketplace-ship-flip":
      return checklist("First 15 minutes (ship arbitrage)", [
        "Connect Gmail under Connections when you are ready to approve sends.",
        `Open Computers and open ${scout}'s ship-flip worksheet.`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `Approve buys and listings yourself; ${matcher} drafts shipping-safe copy.`,
      ]);
    case "liquidation-reseller":
      return checklist("First 15 minutes (liquidation resale)", [
        "Connect Gmail under Connections if you plan to approve outreach later.",
        `Open Computers for ${scout}'s pallet watch stub.`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `Approve every bid and go-live card from ${scout} and ${matcher}.`,
      ]);
    case "amazon-influencer":
      return checklist("First 15 minutes (Amazon creator)", [
        "Connect Gmail under Connections if you plan to approve outreach later.",
        `Open Computers for ${scout}'s creator watch list.`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `You film; approve ${matcher}'s scripts with disclosures before upload.`,
      ]);
    case "home-services":
      return checklist("First 15 minutes (home services leads)", [
        "Connect Gmail under Connections when you are ready to approve outreach.",
        `Open Computers and skim ${scout}'s tradie partner notes for your city.`,
        "Open Routines and tap Queue on a run, or wait for the next automatic pass (about every 24 hours).",
        `Approve partnership and intro cards from ${scout} and ${matcher}.`,
      ]);
    default:
      return null;
  }
}

export function firstStepsChecklist(
  templateId: string | null | undefined,
  names: SpecialistNames,
): FirstStepsChecklist | null {
  if (!templateId || !(LIVE_TEMPLATE_IDS as readonly string[]).includes(templateId)) return null;
  return forTemplate(templateId, names);
}