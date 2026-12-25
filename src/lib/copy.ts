import type { Capital, Profile, Space } from "./types";
import { TEMPLATES } from "./templates";
import { marketFromProfile } from "./market";

const PLACE_LIKE_RE = /^[A-Za-z][A-Za-z\s.'-]{0,26}$/;
const NON_PLACE_RE = /\b(test|answer|qa|debug|lorem|asdf|foo|bar)\b/i;

function looksLikePlaceLabel(label: string) {
  if (!label || label.length > 28 || !PLACE_LIKE_RE.test(label)) return false;
  if (NON_PLACE_RE.test(label)) return false;
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length > 3) return false;
  return true;
}

/** Turn triage location into a short place label for names and hero copy. */
export function cityOf(location: string) {
  const trimmed = location.trim();
  if (!trimmed) return "your area";
  const metro = trimmed.match(/\b([A-Za-z][A-Za-z\s.'-]{1,24}),\s*[A-Z]{2}\b/);
  if (metro) return metro[1]!.trim();
  const first = trimmed.split(",")[0]?.trim() ?? "";
  if (looksLikePlaceLabel(first)) return first;
  return "your area";
}

export const LIVE_TEMPLATE_IDS = [
  "content-clipping",
  "marketplace-local-flip",
  "marketplace-ship-flip",
  "liquidation-reseller",
  "amazon-influencer",
  "home-services",
] as const;

export type TemplateId = (typeof LIVE_TEMPLATE_IDS)[number] | "gov-contract-broker" | "mobile-detailing" | "estate-clearance";

export function businessName(profile: Profile, templateId: TemplateId = "home-services") {
  const city = cityOf(profile.location);
  switch (templateId) {
    case "mobile-detailing":
      return `${city} Driveway Detail`;
    case "content-clipping":
      return `${city} Clip Studio`;
    case "marketplace-local-flip":
      return `${city} Local Flip`;
    case "marketplace-ship-flip":
      return `${city} Ship Flip`;
    case "liquidation-reseller":
      return `${city} Liquidation Lab`;
    case "amazon-influencer":
      return `${city} Creator Reviews`;
    case "gov-contract-broker":
      return `${city} Gov Services Broker`;
    default:
      return `${city} Home Match`;
  }
}

export function capitalPhrase(capital: Capital) {
  switch (capital) {
    case "none":
      return "basically no cash";
    case "under-100":
      return "under $100";
    case "100-500":
      return "$100 to $500";
    case "more":
      return "more than $500";
  }
}

export function spacePhrase(space: Space) {
  switch (space) {
    case "none":
      return "no extra room at home";
    case "corner":
      return "a corner at home";
    case "spare-room":
      return "a spare room";
    case "garage":
      return "a garage or shed";
  }
}

function personalizeSuffix(profile: Profile, pitch: string, templateId: TemplateId) {
  let summary = pitch;
  const tradesSuffix =
    templateId === "home-services" || templateId === "mobile-detailing";
  if (tradesSuffix) {
    if (profile.trades === "no") {
      summary += ` You said trades are not your first choice. This path can sit beside ${profile.interests || "what you already like"}.`;
    } else if (profile.trades === "maybe") {
      summary += ` You were unsure about trades. The day to day is matching and follow-up, which lines up with ${profile.skills || "talking to people"}.`;
    } else {
      summary += ` You are open to local services work. Customers will feel your skill with ${profile.skills || "practical work"}.`;
    }
  }
  return summary;
}

function cardForTemplate(profile: Profile, templateId: TemplateId, title: string, pitchCore: string) {
  const city = cityOf(profile.location);
  const name = businessName(profile, templateId);
  const cash = capitalPhrase(profile.capital);
  const pitch = `${pitchCore} You can start with ${cash}. ${name} runs in ${city} with Bizzie as your only agent contact.`;
  return {
    id: templateId,
    live: true as const,
    title,
    name,
    city,
    summary: personalizeSuffix(profile, pitch, templateId),
  };
}

export function liveCardCopy(profile: Profile) {
  const market = marketFromProfile(profile);
  return cardForTemplate(
    profile,
    "home-services",
    "Home services leads",
    `${businessName(profile, "home-services")} connects homeowners with local ${market.tradePlural} and keeps a margin when a job is booked.`,
  );
}

export function detailingCardCopy(profile: Profile) {
  return cardForTemplate(
    profile,
    "mobile-detailing",
    "Mobile detailing bookings",
    `${businessName(profile, "mobile-detailing")} books driveway details and hands jobs to mobile detailers who own the gear. You keep the booking margin.`,
  );
}

export function liveCardCopyForTemplate(profile: Profile, templateId: TemplateId) {
  const template = TEMPLATES.find((item) => item.id === templateId);
  const title = template?.title ?? templateId;
  switch (templateId) {
    case "mobile-detailing":
      return detailingCardCopy(profile);
    case "home-services":
      return liveCardCopy(profile);
    case "content-clipping":
      return cardForTemplate(
        profile,
        templateId,
        title,
        "Your crew sources short clips, dedupes reposts, and drafts vertical edits for your approval.",
      );
    case "marketplace-local-flip":
      return cardForTemplate(
        profile,
        templateId,
        title,
        "Scouts run pickup math on local deals; matchers draft relists and negotiation messages.",
      );
    case "marketplace-ship-flip":
      return cardForTemplate(
        profile,
        templateId,
        title,
        "Scouts model freight on national deals; matchers draft buyer-safe listings.",
      );
    case "liquidation-reseller":
      return cardForTemplate(
        profile,
        templateId,
        title,
        "Scouts watch pallets and comps; matchers draft live scripts or marketplace posts.",
      );
    case "amazon-influencer":
      return cardForTemplate(
        profile,
        templateId,
        title,
        "Scouts track Creator Connections; matchers draft disclosed review scripts.",
      );
    default:
      return liveCardCopy(profile);
  }
}

export function siteCopy(profile: Profile, businessNameText: string, city: string, templateId: TemplateId = "home-services") {
  const interests = profile.interests.trim() || "local work";
  const skills = profile.skills.trim() || "getting a clear answer out of a messy job";
  const constraint = profile.constraints.trim();
  const about = `${businessNameText} is run by someone into ${interests}, and good at ${skills}. The working setup is ${spacePhrase(profile.space)}.${constraint ? ` Constraint they asked us to respect: ${constraint}.` : ""}`;
  const contact = "Messages stay in the demo workspace. They are not emailed or texted to anyone.";

  if (templateId === "mobile-detailing") {
    return {
      eyebrow: `Mobile detailing in ${city}`,
      hero: `${businessNameText} books driveway washes and interior details in ${city} without you buying a van full of gear.`,
      sub: `The customer picks a time and driveway. A mobile detailer who already owns the equipment gets the job. You keep a small booking margin. Started with ${capitalPhrase(profile.capital)} and ${spacePhrase(profile.space)}.`,
      steps: [
        { title: "Book a driveway slot", body: "Name, phone, address, and the detail you want. The request is saved in your workspace." },
        { title: "Match a detailer", body: "We introduce the booking to a mobile pro who already serves this area." },
        { title: "Keep the margin", body: "You earn when the appointment is booked. You do not buy polish, towels, or a trailer." },
      ],
      about,
      contact,
      leadCta: "Request a detail",
      leadPlaceholder: "Full exterior wash, Saturday morning",
      heroCta: "Book a detail",
    };
  }

  const market = marketFromProfile(profile);
  return {
    eyebrow: `Home services in ${city}`,
    hero: `${businessNameText} helps homeowners in ${city} book a plumber, electrician, or painter without the runaround.`,
    sub: `The homeowner describes the job. A local ${market.tradeSingular} who wants the work gets the introduction. You keep a small margin. Started with ${capitalPhrase(profile.capital)} and ${spacePhrase(profile.space)}.`,
    steps: [
      { title: "Tell us the job", body: "Name, phone, address, and what needs doing. The request is saved in your workspace." },
      { title: `Match a ${market.localProLabel}`, body: `We introduce the job to a ${market.localProLabel} who covers this area.` },
      { title: "Keep the margin", body: "You earn when the job is booked. You do not buy parts or own a van." },
    ],
    about,
    contact,
    leadCta: `Request a ${market.tradeSingular}`,
    leadPlaceholder: "Leaking kitchen faucet",
    heroCta: "Describe the job",
  };
}