export interface Tradie {
  name: string;
  trade: string;
  contact: string;
}

export const TRADIES: Tradie[] = [
  { name: "North Loop Plumbing", trade: "plumber", contact: "sam@northloop.example" },
  { name: "Ridge Electric", trade: "electrician", contact: "casey@ridge.example" },
  { name: "Sunday Paint Co", trade: "painter", contact: "june@sundaypaint.example" },
];

export const DETAILERS: Tradie[] = [
  { name: "Shine Lane Mobile", trade: "exterior detail", contact: "morgan@shinelane.example" },
  { name: "Curbside Gloss", trade: "interior detail", contact: "taylor@curbside.example" },
  { name: "Driveway Pro Wash", trade: "full detail", contact: "jamie@drivewaypro.example" },
];

/** Fixture rows for unit tests only; not returned by cnstrct-search in production paths. */
export function fixtureTradiesForTests() {
  return TRADIES;
}

export function searchTradies(city: string) {
  return [
    `cnstrct-search does not ship a live tradie directory for ${city}.`,
    "Use web_search (for example: plumbers in " + city + ") or prospect_companies_search when prospecting is connected.",
    "Offline test fixtures exist in code with placeholder contacts; they are not real prospects and are not listed here.",
  ].join("\n");
}

export function searchDetailers(city: string) {
  return [
    `cnstrct-search does not ship a live detailer directory for ${city}.`,
    "Use web_search (for example: mobile car detailing in " + city + ") or prospect_companies_search when connected.",
    "Offline test fixtures exist in code with placeholder contacts; they are not real prospects and are not listed here.",
  ].join("\n");
}

export function partnersForTemplate(templateId: string) {
  return templateId === "mobile-detailing" ? DETAILERS : TRADIES;
}
