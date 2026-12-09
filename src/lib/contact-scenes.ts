export type ContactScene = {
  id: string;
  src: string;
  alt: string;
};

export const CONTACT_SCENES: ContactScene[] = [
  {
    id: "garage-inventory",
    src: "/contact/garage-inventory.webp",
    alt: "A home garage set up as a small business with labeled shelves and inventory.",
  },
  {
    id: "desk-birdseye",
    src: "/contact/desk-birdseye.webp",
    alt: "Bird's-eye view of a desk with a laptop, notes, and hands planning work.",
  },
];