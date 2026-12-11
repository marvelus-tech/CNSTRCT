import { LIVE_TEMPLATE_IDS } from "@/lib/copy";

export type PinOwnerRole = "scout" | "matcher";

export type WorkspacePinCatalogEntry = {
  rel: string;
  title: string;
  description: string;
  ownerRole: PinOwnerRole;
};

const CATALOG: Record<string, WorkspacePinCatalogEntry[]> = {
  "content-clipping": [
    { rel: "notes/niche.md", title: "Clip niche", description: "Angles and credit rules for your city.", ownerRole: "scout" },
    { rel: "notes/clips-queue.md", title: "Clip queue", description: "Source ideas waiting for edit QA.", ownerRole: "scout" },
    { rel: "notes/edit-briefs.md", title: "Edit briefs", description: "Caption and QA briefs for each clip.", ownerRole: "matcher" },
  ],
  "marketplace-local-flip": [
    { rel: "notes/flip-pack.json", title: "Flip rules", description: "Radius, city, and minimum margin Cole uses.", ownerRole: "scout" },
    { rel: "notes/saved-searches.md", title: "Saved searches", description: "Keywords and radius around your city.", ownerRole: "scout" },
    { rel: "notes/flip-math.md", title: "Flip math", description: "Ask, resale, pickup, and margin table.", ownerRole: "scout" },
    { rel: "notes/photo-shot-list.md", title: "Photo shot list", description: "What you shoot before anything goes live.", ownerRole: "scout" },
    { rel: "notes/relist-drafts.md", title: "Relist drafts", description: "Listing copy waiting on your approval.", ownerRole: "matcher" },
  ],
  "marketplace-ship-flip": [
    { rel: "notes/ship-flip.md", title: "Ship flip worksheet", description: "Freight, fees, and landed cost rows.", ownerRole: "scout" },
    { rel: "notes/listing-drafts.md", title: "Listing drafts", description: "Shipping-safe listing copy for approval.", ownerRole: "matcher" },
  ],
  "liquidation-reseller": [
    { rel: "notes/pallets.md", title: "Pallet watch", description: "Lots, max bids, and channels.", ownerRole: "scout" },
    { rel: "notes/channel-scripts.md", title: "Channel scripts", description: "Live and resale copy drafts.", ownerRole: "matcher" },
  ],
  "amazon-influencer": [
    { rel: "notes/creator-watch.md", title: "Creator watch", description: "Products, gaps, and disclosure status.", ownerRole: "scout" },
    { rel: "notes/script-outlines.md", title: "Script outlines", description: "Hooks and disclosure lines to film.", ownerRole: "matcher" },
  ],
  "home-services": [
    { rel: "notes/tradies.md", title: "Tradie partners", description: "Partnership drafts for your city.", ownerRole: "scout" },
    { rel: "notes/intro-drafts.md", title: "Intro drafts", description: "Homeowner intro emails for approval.", ownerRole: "matcher" },
  ],
};

export function pinCatalogForTemplate(templateId: string): WorkspacePinCatalogEntry[] {
  return CATALOG[templateId] ?? [];
}

export function allTemplatesHavePinCatalog() {
  return LIVE_TEMPLATE_IDS.every((id) => pinCatalogForTemplate(id).length > 0);
}