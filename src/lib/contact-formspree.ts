/** Shared with consultation intake; contact posts use `_subject: "BizOS contact"`. */
export const FORMSPREE_CONTACT_DEFAULT_ID = "mqpqednq";

/** Formspree form id for the public contact page (POST to https://formspree.io/f/{id}). */
export const FORMSPREE_CONTACT_ID =
  process.env.NEXT_PUBLIC_FORMSPREE_CONTACT_ID?.trim() || FORMSPREE_CONTACT_DEFAULT_ID;

/** Resolved endpoint for client submit (default https://formspree.io/f/mqpqednq). */
export function formspreeContactEndpoint(): string {
  return `https://formspree.io/f/${FORMSPREE_CONTACT_ID}`;
}