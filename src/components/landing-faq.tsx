"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LandingSection } from "@/components/landing-section";
import { FAQS, LANDING_FAQ_INTRO } from "@/lib/faq";

function faqValue(index: number) {
  return `faq-item-${index}`;
}

export function LandingFaq() {
  return (
    <LandingSection id="faq" aria-labelledby="faq-heading">
      <div className="landing-faq mx-auto max-w-2xl">
        <h2 id="faq-heading" className="sr-only">
          Questions people ask first
        </h2>
        <p className="landing-faq-intro">{LANDING_FAQ_INTRO}</p>

        <Accordion.Root type="single" collapsible className="landing-faq-list">
          {FAQS.map((item, index) => (
            <Accordion.Item
              key={item.question}
              value={faqValue(index)}
              className="landing-faq-item"
            >
              <Accordion.Header className="landing-faq-header">
                <Accordion.Trigger className="landing-faq-trigger">
                  <span className="landing-faq-question">{item.question}</span>
                  <span className="landing-faq-toggle" aria-hidden>
                    <Plus className="landing-faq-toggle-icon" strokeWidth={1.5} />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="landing-faq-content">
                <div className="landing-faq-panel">
                  <p className="landing-faq-answer">{item.answer}</p>
                  {item.image ? (
                    <div className="landing-faq-media">
                      <Image
                        src={item.image.src}
                        alt={item.image.alt}
                        width={220}
                        height={275}
                        sizes="(min-width: 768px) 220px, 100vw"
                        className="landing-faq-image"
                      />
                    </div>
                  ) : null}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>

        <Link href="/triage" className="landing-faq-cta">
          <span className="landing-faq-cta-label">Start a BIZ</span>
          <span className="landing-faq-toggle landing-faq-toggle--cta" aria-hidden>
            <ArrowUpRight className="landing-faq-cta-icon" strokeWidth={1.5} />
          </span>
        </Link>
      </div>
    </LandingSection>
  );
}