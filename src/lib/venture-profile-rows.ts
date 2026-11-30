import type { Profile } from "./types";

/** Triage answer rows for a single business snapshot (profile_json). */
export function ventureProfileRows(profile: Profile): [string, string][] {
  return [
    ["Interests", profile.interests],
    ["Skills", profile.skills],
    ["Location", profile.location],
    ["Space", profile.space],
    ["Capital", profile.capital],
    ["Trades", profile.trades],
    ["Constraints", profile.constraints || "none listed"],
    ["Idea", profile.hasIdea ? profile.ideaText || "Yes" : "Not yet"],
  ];
}