import type { AgentRole } from "../types";
import { type RoutineScheduleSpec } from "../routine-schedule";
import { PLATFORM_TOOL_IDS } from "./platform-tools";
import * as playbooks from "./playbooks";

/**
 * A business type is data: three roles, their tools, and their routines.
 * openDesk looks up a blueprint. It does not grow a new branch per template.
 *
 * Runtime tool lists = PLATFORM_TOOLS (all specialists) + per-role extras.
 * Orchestrator extras are delegate and list_leads only.
 *
 * Long instruction and routine prompt text lives in playbooks.ts (server-only).
 */

import type { MarketContext } from "../market";

export type BlueprintContext = MarketContext;

export interface RoutineBlueprint {
  name: string;
  scheduleLabel: string;
  intervalMs: number;
  scheduleSpec: RoutineScheduleSpec;
  prompt: (ctx: BlueprintContext) => string;
}

export interface RoleBlueprint {
  role: AgentRole;
  name: string;
  title: string;
  specialty: string;
  instructions: (ctx: BlueprintContext) => string;
  tools: string[];
  routines: RoutineBlueprint[];
}

export interface BusinessBlueprint {
  templateId: string;
  roles: RoleBlueprint[];
  exampleLead: (city: string) => { name: string; phone: string; address: string; service: string };
}

const DAY = 24 * 60 * 60 * 1000;

const LABEL_MORNING = "Daily at 8:00";
const LABEL_WEEKDAY_8 = "Weekdays at 8:00";
const LABEL_DAILY_9 = "Daily at 9:00";
const SPEC_MORNING: RoutineScheduleSpec = { kind: "dailyAt", hour: 8, minute: 0 };
const SPEC_WEEKDAY_8: RoutineScheduleSpec = {
  kind: "weekdaysAt",
  hour: 8,
  minute: 0,
  weekdays: [1, 2, 3, 4, 5],
};
const SPEC_DAILY_9: RoutineScheduleSpec = { kind: "dailyAt", hour: 9, minute: 0 };

const COMPUTER = ["shell", "write_file", "read_file", "list_files", "screenshot"];
const WEB_SEARCH = "web_search";

/** Scout niches that may propose purchases (still approval-gated in policy.ts). */
export const SCOUT_SPEND_TEMPLATE_IDS = new Set([
  "marketplace-local-flip",
  "marketplace-ship-flip",
  "liquidation-reseller",
]);

/** Per-role tools beyond the shared platform registry. */
export const ORCHESTRATOR_TOOL_EXTRAS = ["delegate", "list_leads", "update_lead_pipeline"];
export const SCOUT_TOOL_EXTRAS = [...COMPUTER, WEB_SEARCH, "send_outreach"];
export const MATCHER_TOOL_EXTRAS = ["list_leads", "update_lead_pipeline", ...COMPUTER, WEB_SEARCH, "send_match"];

const ROLE_TOOL_EXTRAS: Record<AgentRole, readonly string[]> = {
  orchestrator: ORCHESTRATOR_TOOL_EXTRAS,
  scout: SCOUT_TOOL_EXTRAS,
  matcher: MATCHER_TOOL_EXTRAS,
};

const COMPUTER_OR_SEND = new Set([...COMPUTER, "send_outreach", "send_match", "spend"]);
const PLATFORM_TOOL_SET = new Set(PLATFORM_TOOL_IDS);

function dedupeTools(tools: readonly string[]) {
  return [...new Set(tools)];
}

/** Merge role extras with platform tools for specialists. */
export function toolsForRole(role: AgentRole, templateId?: string): string[] {
  let extras = [...ROLE_TOOL_EXTRAS[role]];
  if (role === "scout" && templateId && SCOUT_SPEND_TEMPLATE_IDS.has(templateId)) {
    extras = dedupeTools([...extras, "spend"]);
  }
  if (role === "orchestrator") return dedupeTools(extras);
  return dedupeTools([...extras, ...PLATFORM_TOOL_IDS]);
}

export function roleToolExtras(role: AgentRole): readonly string[] {
  return ROLE_TOOL_EXTRAS[role];
}

export function validateBlueprint(blueprint: BusinessBlueprint): { ok: true } | { ok: false; reason: string } {
  if (blueprint.roles.length !== 3) return { ok: false, reason: "A blueprint needs exactly three roles." };
  const orchestrators = blueprint.roles.filter((role) => role.role === "orchestrator");
  if (orchestrators.length !== 1) return { ok: false, reason: "A blueprint needs exactly one orchestrator." };
  const orchestrator = orchestrators[0]!;
  if (orchestrator.tools.some((tool) => COMPUTER_OR_SEND.has(tool))) {
    return { ok: false, reason: "The orchestrator cannot send, spend, or use a computer." };
  }
  if (orchestrator.tools.some((tool) => PLATFORM_TOOL_SET.has(tool))) {
    return { ok: false, reason: "The orchestrator cannot call platform tools." };
  }
  for (const role of blueprint.roles) {
    if (!role.name.trim() || !role.specialty.trim()) return { ok: false, reason: `${role.role} needs a name and specialty.` };
    if (!role.tools.length) return { ok: false, reason: `${role.role} needs tools.` };
    if (!role.routines.length) return { ok: false, reason: `${role.role} needs a routine.` };
  }
  const specialists = blueprint.roles.filter((role) => role.role !== "orchestrator");
  if (specialists.length !== 2) return { ok: false, reason: "A blueprint needs two specialists." };
  const bizzie = orchestrators[0]!;
  if (bizzie.name !== "Bizzie") return { ok: false, reason: "Orchestrator must be named Bizzie." };
  return { ok: true };
}

function orchestratorRole(scoutName: string, matcherName: string): RoleBlueprint {
  return {
    role: "orchestrator",
    name: "Bizzie",
    title: "Chief of staff",
    specialty: "Routes the owner's requests to the specialists",
    instructions: (ctx) => playbooks.orchestratorInstructions(ctx, scoutName, matcherName),
    tools: toolsForRole("orchestrator", undefined),
    routines: [
      {
        name: "Morning owner brief",
        scheduleLabel: LABEL_MORNING,
        intervalMs: DAY,
        scheduleSpec: SPEC_MORNING,
        prompt: () => playbooks.orchestratorMorningPrompt(scoutName, matcherName),
      },
    ],
  };
}

function leadExample(
  city: string,
  patch: Partial<{ name: string; phone: string; address: string; service: string }> = {},
) {
  return {
    name: patch.name ?? "Jordan Lee",
    phone: patch.phone ?? "555-0100",
    address: patch.address ?? `100 Main Street, ${city}`,
    service: patch.service ?? "Workflow sample",
  };
}

export const BLUEPRINTS: Record<string, BusinessBlueprint> = {
  "content-clipping": {
    templateId: "content-clipping",
    roles: [
      orchestratorRole("Ken", "Rae"),
      {
        role: "scout",
        name: "Ken",
        title: "Clip scout",
        specialty: "Sources clips with dedupe rules",
        instructions: playbooks.contentClippingScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Source cycle",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.contentClippingScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Rae",
        title: "Edit QA",
        specialty: "Packages clip briefs and schedule drafts",
        instructions: playbooks.contentClippingMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Edit QA pass",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.contentClippingMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "GTA live highlight, 9:16 edit batch" }),
  },
  "marketplace-local-flip": {
    templateId: "marketplace-local-flip",
    roles: [
      orchestratorRole("Cole", "Dana"),
      {
        role: "scout",
        name: "Cole",
        title: "Listing scout",
        specialty: "Finds local flips with pickup math",
        instructions: playbooks.marketplaceLocalFlipScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Local flip sweep",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.marketplaceLocalFlipScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Dana",
        title: "Relist drafts",
        specialty: "Drafts negotiation and relist copy",
        instructions: playbooks.marketplaceLocalFlipMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Relist draft",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.marketplaceLocalFlipMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "Underpriced couch pickup in suburb" }),
  },
  "marketplace-ship-flip": {
    templateId: "marketplace-ship-flip",
    roles: [
      orchestratorRole("Miles", "Ivy"),
      {
        role: "scout",
        name: "Miles",
        title: "Ship arbitrage scout",
        specialty: "Models freight and national comps",
        instructions: playbooks.marketplaceShipFlipScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Ship flip scan",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.marketplaceShipFlipScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Ivy",
        title: "Landed cost packaging",
        specialty: "Drafts shippable listings with fee math",
        instructions: playbooks.marketplaceShipFlipMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Ship listing draft",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.marketplaceShipFlipMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "Small goods arbitrage with freight quote" }),
  },
  "liquidation-reseller": {
    templateId: "liquidation-reseller",
    roles: [
      orchestratorRole("Pax", "Lena"),
      {
        role: "scout",
        name: "Pax",
        title: "Liquidation scout",
        specialty: "Watches pallets and auction comps",
        instructions: playbooks.liquidationResellerScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Pallet watch",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.liquidationResellerScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Lena",
        title: "Channel packaging",
        specialty: "Drafts live scripts and multi-channel listings",
        instructions: playbooks.liquidationResellerMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Channel fit draft",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.liquidationResellerMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "B-Stock pallet bid worksheet" }),
  },
  "amazon-influencer": {
    templateId: "amazon-influencer",
    roles: [
      orchestratorRole("Trev", "Sage"),
      {
        role: "scout",
        name: "Trev",
        title: "Creator scout",
        specialty: "Tracks Creator Connections gaps",
        instructions: playbooks.amazonInfluencerScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Creator watch",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.amazonInfluencerScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Sage",
        title: "Script packaging",
        specialty: "Drafts review scripts with disclosures",
        instructions: playbooks.amazonInfluencerMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Script draft",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.amazonInfluencerMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "Hands-on review draft with disclosure" }),
  },
  "home-services": {
    templateId: "home-services",
    roles: [
      orchestratorRole("Mara", "Jules"),
      {
        role: "scout",
        name: "Mara",
        title: "Trade partner scout",
        specialty: "Finds local trade partners and drafts partnership email",
        instructions: playbooks.homeServicesScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Weekday partner sweep",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.homeServicesScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Jules",
        title: "Lead matcher",
        specialty: "Reads homeowner leads and drafts introductions",
        instructions: playbooks.homeServicesMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "New lead check",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.homeServicesMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => ({
      name: "Alex Rivera",
      phone: "555-0100",
      address: `12 Pine Street, ${city}`,
      service: "Kitchen faucet leak",
    }),
  },
  "gov-contract-broker": {
    templateId: "gov-contract-broker",
    roles: [
      orchestratorRole("Sam", "Rue"),
      {
        role: "scout",
        name: "Sam",
        title: "SAM reader",
        specialty: "Summarizes service notices for review",
        instructions: playbooks.govContractBrokerScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "SAM digest",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.govContractBrokerScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Rue",
        title: "Bid packaging",
        specialty: "Drafts subcontractor outreach and margin worksheets",
        instructions: playbooks.govContractBrokerMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Bid package draft",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.govContractBrokerMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => leadExample(city, { service: "Facilities RFP summary (educational only)" }),
  },
  "mobile-detailing": {
    templateId: "mobile-detailing",
    roles: [
      orchestratorRole("Riley", "Sam"),
      {
        role: "scout",
        name: "Riley",
        title: "Partnership drafts",
        specialty: "Finds mobile detailers and drafts shop email",
        instructions: playbooks.mobileDetailingScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Weekday detailer sweep",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.mobileDetailingScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Sam",
        title: "Job match",
        specialty: "Reads driveway bookings and drafts introductions",
        instructions: playbooks.mobileDetailingMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "New booking check",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.mobileDetailingMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => ({
      name: "Jordan Lee",
      phone: "555-0142",
      address: `88 Maple Drive, ${city}`,
      service: "Full exterior wash, Saturday 9am",
    }),
  },
  "estate-clearance": {
    templateId: "estate-clearance",
    roles: [
      orchestratorRole("Nora", "Eli"),
      {
        role: "scout",
        name: "Nora",
        title: "Pickup drafts",
        specialty: "Drafts pickup-partner notes for house clearances",
        instructions: playbooks.estateClearanceScoutInstructions,
        tools: toolsForRole("scout"),
        routines: [
          {
            name: "Pickup partner sweep",
            scheduleLabel: LABEL_WEEKDAY_8,
            intervalMs: DAY,
            scheduleSpec: SPEC_WEEKDAY_8,
            prompt: playbooks.estateClearanceScoutRoutinePrompt,
          },
        ],
      },
      {
        role: "matcher",
        name: "Eli",
        title: "Listing drafts",
        specialty: "Drafts marketplace listings after the owner approves",
        instructions: playbooks.estateClearanceMatcherInstructions,
        tools: toolsForRole("matcher"),
        routines: [
          {
            name: "Listing draft check",
            scheduleLabel: LABEL_DAILY_9,
            intervalMs: DAY,
            scheduleSpec: SPEC_DAILY_9,
            prompt: playbooks.estateClearanceMatcherRoutinePrompt,
          },
        ],
      },
    ],
    exampleLead: (city) => ({
      name: "Pat Nguyen",
      phone: "555-0166",
      address: `4 Oak Lane, ${city}`,
      service: "Clear a two-bedroom house",
    }),
  },
};

export function hydrateBlueprintTools(blueprint: BusinessBlueprint): BusinessBlueprint {
  return {
    ...blueprint,
    roles: blueprint.roles.map((role) => ({
      ...role,
      tools: toolsForRole(role.role, blueprint.templateId),
    })),
  };
}

export function blueprintFor(templateId: string): BusinessBlueprint | null {
  const raw = BLUEPRINTS[templateId];
  if (!raw) return null;
  return hydrateBlueprintTools(raw);
}