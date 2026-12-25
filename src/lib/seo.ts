export const SITE_NAME = "BizOS";

export const HOME_TITLE = "BizOS | Your founding team ships from your workspace";

export const HOME_DESCRIPTION =
  "BizOS finds a business that fits you, then starts your founding bots in your workspace. Less guesswork, less friction. You approve every draft before it ships.";

export const TRIAGE_TITLE = "BizOS onboarding | Your skills, cash, space, and city";

export const TRIAGE_DESCRIPTION =
  "Answer eight BizOS questions, one at a time. Share skills, cash, space, and city so live paths that fit your answers are ranked for you on the next screen.";

export const OPPORTUNITIES_TITLE = "BizOS opportunity paths | Paths that fit your answers";

export const OPPORTUNITIES_DESCRIPTION =
  "Review live BizOS paths matched to your space, capital, and interests. Paths that did not fit stay in a short list with reasons. More verticals are coming soon.";

export const CONSULTATION_TITLE = "BizOS consultation intake | Honest follow-up on your idea";

export const CONSULTATION_DESCRIPTION =
  "Request a BizOS consultation when your idea is more custom than our six live playbooks. Share your goal and we call you back. No checkout or false promises.";

export const DASHBOARD_TITLE = "BizOS workspace | Agent chat, computer, and approvals";

export const DASHBOARD_DESCRIPTION =
  "Run your BizOS business from one screen. Read the agent chat, open the sandbox computer, and approve or reject each drafted note before it is marked sent.";

export const CONTACT_TITLE = "BizOS contact us | Feedback, questions, and partnerships";

export const CONTACT_DESCRIPTION =
  "Reach the BizOS team with product feedback, setup questions, or partnership ideas. We read every note and reply when we can. Your details stay with us.";

export const WAITLIST_TITLE = "BizOS waitlist | Private beta access for new owners";

export const WAITLIST_DESCRIPTION =
  "BizOS is in a private beta. Join the waitlist with your email to get early access to triage, construction, and your Cmd center founding team when invites go out.";

export const BLOG_INDEX_TITLE = "BizOS blog | AI adoption and US new business growth";

export const BLOG_INDEX_DESCRIPTION =
  "BizOS blog on AI adoption for small businesses, new US business applications, revenue trends, and founding agents that provision your custom business workspace.";

export const CALLBACK_TITLE = "BizOS sign-in | Finish your email magic link today";

export const CALLBACK_DESCRIPTION =
  "Finish your BizOS email magic link on this page. If email sign-in is not configured on this host, continue with the demo session this browser already stored.";

export const NOT_FOUND_TITLE = "BizOS missing page | The page you wanted is not here";

export const NOT_FOUND_DESCRIPTION =
  "That BizOS page is not here. Head home, see the sample Harbor business, or start triage and build a small business from the skills and cash on hand now.";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function fitTitle(text: string) {
  let title = text.replace(/\s+/g, " ").trim();
  if (title.length > 60) {
    const cut = title.slice(0, 60);
    const space = cut.lastIndexOf(" ");
    title = (space >= 50 ? cut.slice(0, space) : cut).trim();
  }
  while (title.length < 50) title = `${title} business`;
  return title.length > 60 ? title.slice(0, 60).trim() : title;
}

export function fitDescription(text: string) {
  let description = text.replace(/\s+/g, " ").trim();
  const extra = " Approve the draft before it is marked sent.";
  if (description.length < 150) description = `${description}${extra}`.trim();
  if (description.length > 160) {
    const cut = description.slice(0, 160);
    const space = cut.lastIndexOf(" ");
    description = (space >= 150 ? cut.slice(0, space) : cut).trim();
  }
  while (description.length < 150) description = `${description} Review it.`.trim();
  return description.length > 160 ? description.slice(0, 160).trim() : description;
}

export function businessTitle(name: string, city: string) {
  return fitTitle(`${name} | Local home services in ${city}`);
}

export function businessDescription(name: string, city: string, tradePlural = "contractors") {
  return fitDescription(
    `${name} matches homeowners in ${city} with local ${tradePlural}. Request a repair, meet a vetted pro, and the business keeps a small margin on the booked job.`,
  );
}