import { marketForCountry } from "./market";
import type { Profile } from "./types";

/** Triage answer rows for a single business snapshot (profile_json). */
export function ventureProfileRows(profile: Profile): [string, string][] {
  const market = marketForCountry(profile.country);
  const marketLabel = `${profile.location}, ${market.countryName} (${profile.country})`;
  return [
    ["Interests", profile.interests],
    ["Skills", profile.skills],
    ["Market", marketLabel],
    ["Currency", profile.currency || market.currency],
    ["Time zone", profile.timezone || market.defaultTimezone],
    ["Space", profile.space],
    ["Capital", profile.capital],
    ["Trades", profile.trades],
    ["Constraints", profile.constraints || "none listed"],
    ["Idea", profile.hasIdea ? profile.ideaText || "Yes" : "Not yet"],
  ];
}