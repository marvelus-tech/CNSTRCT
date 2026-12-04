/** Formspree form id for consultation intake (POST to https://formspree.io/f/{id}). */
export const FORMSPREE_CONSULTATION_ID =
  process.env.NEXT_PUBLIC_FORMSPREE_CONSULTATION_ID?.trim() || "mqpqednq";

export function formspreeConsultationEndpoint(): string {
  return `https://formspree.io/f/${FORMSPREE_CONSULTATION_ID}`;
}

export function consultationIntakeEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_BIZOS_CONSULTATION_INTAKE_ENABLED === "false") return false;
  if (process.env.BIZOS_CONSULTATION_INTAKE_ENABLED === "false") return false;
  return true;
}