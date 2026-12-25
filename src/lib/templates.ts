export interface TemplateDefinition {
  id: string;
  live: boolean;
  title: string;
  pitch: string;
  /** Short risk chip on opportunity cards when set. */
  riskLabel?: string;
  /** Short capital chip when set. */
  capitalLabel?: string;
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: "content-clipping",
    live: true,
    title: "Short-form clipping studio",
    pitch:
      "Source viral moments, dedupe reposts, and draft 9:16 edits for approval. No posting until you sign off.",
    riskLabel: "Copyright and platform ToS",
    capitalLabel: "Low: phone and editing tools",
  },
  {
    id: "marketplace-local-flip",
    live: true,
    title: "Local marketplace flip",
    pitch: "Hunt underpriced local listings, run pickup math, and draft relists. You approve every buy and message.",
    riskLabel: "Meetup and listing scams",
    capitalLabel: "Start at $0 with closet inventory",
  },
  {
    id: "marketplace-ship-flip",
    live: true,
    title: "Marketplace ship arbitrage",
    pitch: "Model freight and fees on shippable flips. Specialists draft listings; you approve spend and sends.",
    riskLabel: "Shipping damage and returns",
    capitalLabel: "Low float with careful math",
  },
  {
    id: "liquidation-reseller",
    live: true,
    title: "Liquidation and live resale",
    pitch: "Watch pallets and auctions, comp max bids, and draft live or marketplace sell packs.",
    riskLabel: "Inventory and space risk",
    capitalLabel: "Pallets after closet sales",
  },
  {
    id: "amazon-influencer",
    live: true,
    title: "Amazon review creator",
    pitch: "Track Creator Connections, draft review scripts with disclosures, and queue uploads for approval.",
    riskLabel: "Commission rates and program rules",
    capitalLabel: "No inventory, phone camera",
  },
  {
    id: "home-services",
    live: true,
    title: "Home services leads",
    pitch: "Connect homeowners who need work with local trade partners, and keep a margin. No van, no inventory.",
    riskLabel: "Lead quality and partner fit",
    capitalLabel: "Low: phone and laptop",
  },
  {
    id: "gov-contract-broker",
    live: false,
    title: "Government contract broker",
    pitch:
      "Educational draft only. Summarize SAM notices, draft subcontractor outreach, and margin worksheets. Not legal advice. You approve every bid and signature.",
    riskLabel: "Compliance, liability, net-30 cash",
    capitalLabel: "LLC and systems overhead",
  },
  {
    id: "mobile-detailing",
    live: false,
    title: "Mobile detailing bookings",
    pitch: "Take driveway bookings and hand them to detailers who already have the gear. You keep the booking margin.",
    riskLabel: "No-show bookings and weather",
    capitalLabel: "Low: phone and scheduling",
  },
  {
    id: "estate-clearance",
    live: false,
    title: "Estate-clearance resale",
    pitch: "Collect house-clearance leads, draft pickup notes, and list items only after the owner approves.",
    riskLabel: "Estate access and item condition",
    capitalLabel: "Truck or haul-away partner",
  },
];

export const NEXT_TEMPLATE_NOTES = [
  {
    id: "content-clipping",
    shape: "A clipping studio with Bizzie, a scout on source cycles, and a matcher on edit QA. Capital is a phone and editing time.",
  },
  {
    id: "marketplace-local-flip",
    shape: "Local flip math in scout notes, relist drafts in matcher output. Owner approves every buy and send.",
  },
  {
    id: "gov-contract-broker",
    shape: "SAM summaries and bid worksheets only. Educational disclaimers until legal review. live: false in picker.",
  },
];