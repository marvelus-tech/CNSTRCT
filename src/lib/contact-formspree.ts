/** Formspree form id for the public contact page (POST to https://formspree.io/f/{id}). */
export const FORMSPREE_CONTACT_ID =
  process.env.NEXT_PUBLIC_FORMSPREE_CONTACT_ID?.trim() || "mqpqednq";

export function formspreeContactEndpoint(): string {
  return `https://formspree.io/f/${FORMSPREE_CONTACT_ID}`;
}