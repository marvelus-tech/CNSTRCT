export type FaqItem = {
  question: string;
  answer: string;
  image?: { src: string; alt: string };
};

export const LANDING_FAQ_INTRO =
  "Before you start a biz, most people want the same answers: what BizOS is, what is free, what it costs to run, and how approvals work. Expand a question below for the short version.";

export const FAQS: readonly FaqItem[] = [
  {
    question: "What is BizOS?",
    answer:
      "BizOS is a business operating system. Free triage matches you to one of six live paths (clipping, local flips, ship flips, liquidation, Amazon reviews, home services leads). A paid plan constructs your biz: public site, Cmd center, and workspace where Bizzie orchestrates specialist bots on a shared business computer, with Pins for day-zero context and Routines in your time zone.",
    image: {
      src: "/brand/hero-computer.webp",
      alt: "BizOS business computer on a minimal desk surface",
    },
  },
  {
    question: "Is the questionnaire free?",
    answer:
      "Yes. Triage, profile, and path recommendations cost nothing. Constructing a live business with your founding crew, workspace, and business computer requires Starter, Pro, or Scale.",
    image: {
      src: "/hero/mac/biz-os-mini-computer-exact.png",
      alt: "Compact BizOS computer hardware lockup",
    },
  },
  {
    question: "Do I need startup cash?",
    answer:
      "Depends on the path. Clipping, Amazon review creator, and home services leads can start with little inventory cash. Local closet flips can start at $0. Shipping flips and liquidation need float; triage hides those paths when you say you have none.",
    image: {
      src: "/hero/micro-retail.webp",
      alt: "Small retail inventory for a micro retail path",
    },
  },
  {
    question: "Can a bot email someone on its own?",
    answer:
      "No. Outreach, match intros, spends, and shell commands stop on an approval card in workspace chat until you Allow, edit, or Deny. Gmail sends only run after you allow and Connections has Gmail. With no email connected, approved work may stay as drafts on the business computer.",
    image: {
      src: "/contact/desk-birdseye.webp",
      alt: "Birdseye view of a workspace with tools laid out for review",
    },
  },
  {
    question: "Do routines run without me online?",
    answer:
      "Enabled routines fire on calendar slots anchored to the time zone captured at construct. An external cron job checks about every 15 minutes and enqueues due work; you can pause all routines from the workspace anytime. Each run still hits your approval gates before anything sensitive is marked sent.",
    image: {
      src: "/hero/home-services.webp",
      alt: "Home services business scene with tools and a van",
    },
  },
  {
    question: "Why bots instead of a chatbot?",
    answer:
      "A chatbot is one thread. BizOS gives you Bizzie plus specialists with focused playbooks, Pins your crew maintains, Routines for recurring work, and approvals before outbound actions run. You steer from the workspace; the founding team runs the loop for your path.",
    image: {
      src: "/hero/fitness-coaching.webp",
      alt: "Coach-led fitness business workspace",
    },
  },
];